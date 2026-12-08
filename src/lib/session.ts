import { ApiRequestError, apiConfig, requestJson, setAuthTokenProvider, setSessionExpiredHandler } from '@/lib/api';

export type SessionUser = { username: string };

export class AuthError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

// The API client pulls the token from here and reports session expiry back.
setAuthTokenProvider(getAuthToken);
setSessionExpiredHandler(() => setSession(null, null));

type AuthResponse = { token: string };

type SessionState = { user: SessionUser | null };

let state: SessionState = { user: null };
let token: string | null = null;

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  for (const listener of listeners) listener();
}

export function subscribeToSession(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSessionUser(): SessionUser | null {
  return state.user;
}

export function getAuthToken(): string | null {
  return token;
}

function setSession(nextUser: SessionUser | null, nextToken: string | null) {
  state = { user: nextUser };
  token = nextToken;
  notify();
}

const AUTH_TIMEOUT_MS = 30_000;

async function authRequest(path: string, username: string, password: string): Promise<AuthResponse> {
  if (!apiConfig.baseUrl) {
    throw new AuthError('configuration', 'Connect the production API before signing in. No API base URL is configured.');
  }
  try {
    return await requestJson<AuthResponse>(path, {
      method: 'POST',
      body: { username, password },
      skipAuth: true,
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      // A 401 here is a failed sign-in attempt, not a session expiration;
      // the session-expiry handler is deliberately bypassed.
      throw new AuthError(error.code, error.message);
    }
    throw new AuthError('unknown', 'Signing in failed for an unexpected reason.');
  }
}

export async function login(username: string, password: string): Promise<void> {
  const response = await authRequest('/auth/login', username, password);
  setSession({ username }, response.token);
}

export async function register(username: string, password: string): Promise<void> {
  const response = await authRequest('/auth/register', username, password);
  setSession({ username }, response.token);
}

export function logout(): void {
  setSession(null, null);
}
