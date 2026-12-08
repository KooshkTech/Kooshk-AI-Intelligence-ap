export type DemoState = 'ready' | 'loading' | 'empty' | 'error' | 'unauthorized' | 'forbidden' | 'unavailable';

export type Tone = 'blue' | 'green' | 'red' | 'purple' | 'orange';

export type TrendType = 'positive' | 'negative' | 'neutral';

export type Metric = {
  label: string;
  value: string;
  trend?: string;
  trendType?: TrendType;
  icon: LucideIcon;
  tone: Tone;
};

export type LucideIcon = (typeof import('lucide-react'))['FileText'];

export type PageHeaderData = {
  eyebrow: string;
  title: string;
  description: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: { text: string; source: string }[];
  status?: 'pending' | 'complete';
};

export type WorkflowExecutionData = {
  id: string;
  name: string;
  trigger: string;
  status: 'Complete' | 'Running' | 'Failed' | 'Retrying';
  duration: string;
  started: string;
};

export type EvalDatasetData = { id: string; name: string; focus: string; cases: number; updated: string };

export type EvalRunData = {
  id: string;
  dataset: string;
  status: 'Complete' | 'Running' | 'Failed';
  answerQuality: number | null;
  retrievalRelevance: number | null;
  citationAccuracy: number | null;
  date: string;
};

export type AnalyticsData = {
  usage: {
    totalRequests: string;
    tokens: string;
    cacheHitRate: string;
    cost: string;
    byOrg: { name: string; requests: string; share: number }[];
    history: { day: string; requests: string; tokens: string; cost: string; cacheHits: string }[];
  };
  reports: { id: string; name: string; category: string; period: string; status: string; description: string; sections: string[] }[];
  retrieval: {
    requests: string;
    avgRelevance: string;
    latency: string;
    configs: { id: string; name: string; relevance: number; latency: string; latencyScore: number }[];
  };
};
