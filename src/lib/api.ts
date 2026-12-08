export type ApiMode = 'demo' | 'production';

export type ApiErrorCode = 'configuration' | 'network' | 'unauthorized' | 'forbidden' | 'not-found' | 'server' | 'unknown';

export type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  /** Milliseconds before the request is aborted. Defaults to 30s. */
  timeoutMs?: number;
  /** Skip Bearer injection for auth endpoints (login/register). */
  skipAuth?: boolean;
};

export type ApiConfig = {
  baseUrl: string | null;
  mode: ApiMode;
};

export class ApiRequestError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number | null;

  constructor(message: string, code: ApiErrorCode, status: number | null = null) {
    super(message);
    this.name = 'ApiRequestError';
    this.code = code;
    this.status = status;
  }
}

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || null;

export const apiConfig: ApiConfig = {
  baseUrl: configuredBaseUrl ? configuredBaseUrl.replace(/\/$/, '') : null,
  mode: configuredBaseUrl ? 'production' : 'demo',
};

const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * Supplies the current Bearer token from the central in-memory session
 * store. Registered at startup so the client stays decoupled from it.
 */
let authTokenProvider: (() => string | null) | null = null;

export function setAuthTokenProvider(provider: (() => string | null) | null): void {
  authTokenProvider = provider;
}

/**
 * Called when a protected request receives a 401, meaning the in-memory
 * session token is expired or invalid. The session store registers this
 * so the UI can route to sign-in. Login/register 401s do NOT trigger it
 * — a failed sign-in attempt is not a session expiration.
 */
let onSessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

function getErrorCode(status: number): ApiErrorCode {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not-found';
  if (status >= 500) return 'server';
  return 'unknown';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Extracts a safe, user-presentable message from an error response.
 * Handles a plain string `detail`, FastAPI validation arrays, structured
 * error objects, and missing/malformed bodies. Never surfaces stack
 * traces, SQL, tokens, or internal infrastructure details.
 */
function extractSafeDetail(payload: unknown): string | null {
  if (!isRecord(payload)) return null;

  const detail = payload.detail;
  if (typeof detail === 'string' && detail.trim()) return detail.trim();

  // FastAPI validation errors: { detail: [{ loc, msg, type, ... }] }
  if (Array.isArray(detail)) {
    const messages = detail
      .filter(isRecord)
      .map((item) => (typeof item.msg === 'string' ? item.msg : null))
      .filter((msg): msg is string => msg !== null);
    if (messages.length) return `The request was rejected: ${messages.join('; ')}`;
    return null;
  }

  if (typeof detail === 'string' || detail === undefined) return null;

  // Structured object detail: only its string `message` field is shown.
  if (isRecord(detail) && typeof detail.message === 'string' && detail.message.trim()) {
    return detail.message.trim();
  }

  if (typeof payload.message === 'string' && payload.message.trim()) {
    return payload.message.trim();
  }

  return null;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json();
    const safeDetail = extractSafeDetail(payload);
    if (safeDetail) return safeDetail;
  } catch {
    // Missing or malformed body falls through to the generic message.
  }
  return response.statusText || 'The request could not be completed.';
}

export async function requestJson<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  if (!apiConfig.baseUrl) {
    throw new ApiRequestError('A production API base URL has not been configured.', 'configuration');
  }

  const { body, headers, timeoutMs, skipAuth, ...requestOptions } = options;
  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');
  if (body !== undefined) requestHeaders.set('Content-Type', 'application/json');

  // Bearer token comes from the central in-memory session store.
  const authToken = skipAuth ? null : authTokenProvider?.() ?? null;
  if (authToken) requestHeaders.set('Authorization', `Bearer ${authToken}`);

  const timeoutSignal = AbortSignal.timeout(timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const signal = requestOptions.signal
    ? AbortSignal.any([requestOptions.signal, timeoutSignal])
    : timeoutSignal;

  let response: Response;
  try {
    response = await fetch(`${apiConfig.baseUrl}${path}`, {
      ...requestOptions,
      signal,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'omit',
    });
  } catch {
    throw new ApiRequestError('The API could not be reached.', 'network');
  }

  if (!response.ok) {
    const code = getErrorCode(response.status);
    if (code === 'unauthorized' && onSessionExpired) {
      onSessionExpired();
    }
    throw new ApiRequestError(await readErrorMessage(response), code, response.status);
  }

  if (response.status === 204) return undefined as T;

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    // A 2xx response without valid JSON cannot be trusted; never surface
    // raw parser errors (which can echo body fragments) to the UI.
    throw new ApiRequestError('The API returned an unreadable response.', 'unknown', response.status);
  }
  return payload as T;
}
