import { requestJson } from '@/lib/api';

export type RagSource = {
  text: string;
  source: string;
  score: number;
};

export type RagQueryResponse = {
  answer: string;
  sources: RagSource[];
  confidence: number;
  pending_sql: unknown | null;
  cache_hit: boolean;
  cost_saved: boolean;
  metadata: Record<string, unknown>;
};

export type RagQueryOptions = {
  question: string;
  enable_rerank?: boolean;
  top_k?: number;
  enable_hyde?: boolean;
  search_mode?: string;
  enable_crag?: boolean;
  enable_self_reflective?: boolean;
};

const RAG_TIMEOUT_MS = 60_000;

export async function queryRag(question: string, signal?: AbortSignal): Promise<RagQueryResponse> {
  return requestJson<RagQueryResponse>('/query', {
    method: 'POST',
    body: {
      question,
      // Defaults chosen conservatively; backend may override.
      enable_rerank: true,
      top_k: 5,
      enable_hyde: false,
      search_mode: 'hybrid',
      enable_crag: true,
      enable_self_reflective: true,
    } satisfies RagQueryOptions,
    signal,
    timeoutMs: RAG_TIMEOUT_MS,
  });
}
