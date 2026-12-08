import type { AnalyticsData, EvalDatasetData, EvalRunData, Tone, WorkflowExecutionData } from '@/types';
import type { LucideIcon } from 'lucide-react';

export type Metric = { label: string; value: string; trend?: string; trendType?: 'positive' | 'negative' | 'neutral'; icon: LucideIcon; tone: Tone };
export type MiniStatData = { label: string; value: string; detail: string; icon: LucideIcon; tone?: Tone };
export type WorkflowStepData = { label: string; detail: string; status: 'Complete' | 'Active' | 'Pending'; duration: string };
export type DocumentRow = { name: string; type: string; owner: string; updated: string; status: 'Indexed' | 'Processing' | 'Needs review'; size: string };

export const demoMetrics: Metric[] = [
  { label: 'Total Queries', value: '12,480', trend: '12%', trendType: 'positive', icon: MessageSquare, tone: 'blue' },
  { label: 'Successful', value: '11,842', trend: '95%', trendType: 'positive', icon: CheckCircle2, tone: 'green' },
  { label: 'Failed', value: '638', trend: '5%', trendType: 'negative', icon: AlertCircle, tone: 'red' },
  { label: 'Active Users', value: '824', trend: '18%', trendType: 'positive', icon: UserRound, tone: 'blue' },
  { label: 'Documents', value: '950', trend: '10%', trendType: 'positive', icon: FileText, tone: 'blue' },
  { label: 'Retrieval Success', value: '96.2%', trend: '1.1%', trendType: 'positive', icon: Gauge, tone: 'purple' },
  { label: 'Avg. Response', value: '1.8s', trend: '0.3s', trendType: 'negative', icon: Zap, tone: 'orange' },
  { label: 'Token Usage', value: '2.4M', trend: '20%', trendType: 'positive', icon: Database, tone: 'orange' },
  { label: 'Estimated Cost', value: '$243.50', trend: '15%', trendType: 'positive', icon: CircleDollarSign, tone: 'green' },
  { label: 'System Health', value: '99.9%', trendType: 'neutral', icon: ShieldCheck, tone: 'blue' },
];

export const demoPrompts = [
  'Summarize our latest incident response process',
  'What are the key features of Kooshk AI Intelligence?',
  'Compare retrieval quality across our knowledge bases',
];

export const demoDocuments: DocumentRow[] = [
  { name: 'Incident Response Runbook', type: 'PDF', owner: 'Platform Operations', updated: 'Today, 09:42', status: 'Indexed', size: '2.4 MB' },
  { name: 'Engineering Handbook', type: 'DOCX', owner: 'People Operations', updated: 'Yesterday', status: 'Indexed', size: '1.8 MB' },
  { name: 'Kubernetes Operations Guide', type: 'MD', owner: 'Cloud Infrastructure', updated: 'Dec 04, 2026', status: 'Indexed', size: '842 KB' },
  { name: 'Customer Data Policy', type: 'PDF', owner: 'Security & Compliance', updated: 'Dec 01, 2026', status: 'Needs review', size: '1.1 MB' },
];

export const demoApprovals = [
  { id: 'approval-revenue', title: 'Get top 10 customers by revenue', sql: 'SELECT * FROM customers ORDER BY revenue DESC LIMIT 10', explanation: 'Ranks customers using the approved revenue field and returns the first ten records.', requester: 'Maya Chen', created: '12 min ago' },
  { id: 'approval-region', title: 'Monthly revenue by region', sql: 'SELECT region, SUM(revenue) FROM orders GROUP BY region', explanation: 'Groups approved order revenue by region for the selected reporting period.', requester: 'Jordan Lee', created: '28 min ago' },
];

export const demoWorkflowSteps: WorkflowStepData[] = [
  { label: 'Route intent', detail: 'Classified request as knowledge retrieval', status: 'Complete', duration: '120ms' },
  { label: 'Retrieve RAG', detail: 'Returned relevant indexed document chunks', status: 'Complete', duration: '640ms' },
  { label: 'Generate answer', detail: 'Drafted a source-grounded response', status: 'Complete', duration: '820ms' },
  { label: 'Finalize', detail: 'Validated answer and attached citations', status: 'Active', duration: '220ms' },
];

export const demoCollections = [
  { id: 'c1', name: 'Incident Response', description: 'Runbooks and postmortems', documents: 48, updated: 'Today' },
  { id: 'c2', name: 'Engineering Standards', description: 'Handbooks and architecture decisions', documents: 132, updated: 'Yesterday' },
  { id: 'c3', name: 'Customer Policies', description: 'Data protection and compliance documents', documents: 27, updated: 'Dec 01' },
];

export const demoOrganizations = [
  { id: 'kooshk-demo', name: 'Kooshk Demo (sample)' },
  { id: 'acme-sample', name: 'Acme Corp (sample)' },
];

export const demoPlanUsage = {
  plan: 'Enterprise (demo)',
  seats: { used: 42, total: 60 },
  queries: { used: '12,480', total: '25,000' },
  storage: { used: '48 GB', total: '100 GB' },
  period: 'Current billing period (sample)',
};

export const demoWorkflowExecutions: WorkflowExecutionData[] = [
  { id: 'wf-0942', name: 'Incident summary pipeline', trigger: 'Copilot query', status: 'Complete', duration: '1.8s', started: 'Today, 09:42' },
  { id: 'wf-0912', name: 'Contract retrieval batch', trigger: 'Scheduled', status: 'Failed', duration: '0.6s', started: 'Today, 09:12' },
  { id: 'wf-0847', name: 'Policy cross-reference', trigger: 'Copilot query', status: 'Retrying', duration: '2.4s', started: 'Today, 08:47' },
  { id: 'wf-0815', name: 'Handbook re-index check', trigger: 'Scheduled', status: 'Complete', duration: '3.1s', started: 'Today, 08:15' },
  { id: 'wf-0759', name: 'Customer policy lookup', trigger: 'Copilot query', status: 'Running', duration: '—', started: 'Today, 07:59' },
];

export const demoEvalDatasets: EvalDatasetData[] = [
  { id: 'ds-incident', name: 'Incident response QA set', focus: 'Runbook answers and escalation citations', cases: 42, updated: 'Dec 06, 2026' },
  { id: 'ds-policy', name: 'Customer data policy set', focus: 'Compliance answers with citation targets', cases: 28, updated: 'Dec 02, 2026' },
  { id: 'ds-eng', name: 'Engineering standards set', focus: 'Architecture and handbook retrieval', cases: 61, updated: 'Nov 24, 2026' },
];

export const demoEvalRuns: EvalRunData[] = [
  { id: 'run-118', dataset: 'Incident response QA set', status: 'Complete', answerQuality: 0.91, retrievalRelevance: 0.88, citationAccuracy: 0.94, date: 'Dec 07, 2026' },
  { id: 'run-117', dataset: 'Customer data policy set', status: 'Complete', answerQuality: 0.84, retrievalRelevance: 0.79, citationAccuracy: 0.86, date: 'Dec 05, 2026' },
  { id: 'run-116', dataset: 'Engineering standards set', status: 'Complete', answerQuality: 0.78, retrievalRelevance: 0.82, citationAccuracy: 0.71, date: 'Dec 03, 2026' },
  { id: 'run-115', dataset: 'Incident response QA set', status: 'Failed', answerQuality: null, retrievalRelevance: null, citationAccuracy: null, date: 'Dec 01, 2026' },
  { id: 'run-114', dataset: 'Engineering standards set', status: 'Running', answerQuality: null, retrievalRelevance: null, citationAccuracy: null, date: 'Today' },
];

export type HealthIncident = {
  id: string;
  title: string;
  started: string;
  duration: string;
  status: 'Resolved' | 'Monitoring' | 'Open';
};

export const demoHealthIncidents: HealthIncident[] = [
  { id: 'inc-208', title: 'Elevated retrieval latency', started: 'Dec 06, 14:20', duration: '38 min', status: 'Resolved' },
  { id: 'inc-207', title: 'Document indexing backlog', started: 'Dec 04, 09:05', duration: '1 hr 12 min', status: 'Resolved' },
  { id: 'inc-206', title: 'Cache flush during maintenance', started: 'Nov 29, 23:00', duration: '20 min', status: 'Resolved' },
];

export const demoSecurityEvents = [
  { id: 'sev-1042', event: 'Sign-in succeeded', actor: 'maya.chen', severity: 'Info', detail: 'Sample sign-in event with in-memory session', time: 'Today, 09:41' },
  { id: 'sev-1041', event: 'Sign-in failed', actor: 'unknown.user', severity: 'Warning', detail: 'Sample failed attempt — illustrative only', time: 'Today, 09:12' },
  { id: 'sev-1039', event: 'Session expired', actor: 'jordan.lee', severity: 'Info', detail: 'Sample 401 expiry on a protected request', time: 'Today, 08:55' },
  { id: 'sev-1036', event: 'Permission denied', actor: 'sam.patel', severity: 'Warning', detail: 'Sample 403 — access restricted by backend', time: 'Yesterday, 17:20' },
  { id: 'sev-1031', event: 'Sign-out', actor: 'maya.chen', severity: 'Info', detail: 'Sample sign-out cleared the memory session', time: 'Yesterday, 16:44' },
];

export const demoAnalyticsData: AnalyticsData = {
  usage: {
    totalRequests: '12,480',
    tokens: '2.4M',
    cacheHitRate: '61%',
    cost: '$243.50',
    byOrg: [
      { name: 'Kooshk Demo (sample)', requests: '7,240', share: 58 },
      { name: 'Acme Corp (sample)', requests: '5,240', share: 42 },
    ],
    history: [
      { day: 'Dec 07', requests: '1,942', tokens: '384K', cost: '$38.10', cacheHits: '61%' },
      { day: 'Dec 06', requests: '2,105', tokens: '401K', cost: '$40.02', cacheHits: '58%' },
      { day: 'Dec 05', requests: '1,738', tokens: '352K', cost: '$34.55', cacheHits: '63%' },
      { day: 'Dec 04', requests: '1,655', tokens: '329K', cost: '$32.44', cacheHits: '60%' },
      { day: 'Dec 03', requests: '1,890', tokens: '371K', cost: '$36.66', cacheHits: '62%' },
      { day: 'Dec 02', requests: '1,544', tokens: '298K', cost: '$30.87', cacheHits: '64%' },
      { day: 'Dec 01', requests: '1,606', tokens: '265K', cost: '$30.86', cacheHits: '59%' },
    ],
  },
  reports: [
    { id: 'rpt-usage-monthly', name: 'Monthly usage report', category: 'Usage', period: 'November 2026', status: 'Definition', description: 'Requests, tokens, cache behaviour, and estimated cost per organization.', sections: ['Summary', 'By organization', 'By day', 'Cost notes'] },
    { id: 'rpt-rag-quarterly', name: 'RAG performance report', category: 'RAG performance', period: 'Q4 2026', status: 'Definition', description: 'Retrieval relevance, citation accuracy, and latency distributions.', sections: ['Relevance trend', 'Latency percentiles', 'Top sources'] },
    { id: 'rpt-eval-history', name: 'AI evaluation report', category: 'AI evaluation', period: 'Last 30 days', status: 'Definition', description: 'Evaluation run history and score comparisons across datasets.', sections: ['Run history', 'Score deltas', 'Dataset coverage'] },
    { id: 'rpt-org-activity', name: 'Organization activity report', category: 'Organization', period: 'November 2026', status: 'Definition', description: 'Member activity, role changes, and workspace-level events.', sections: ['Active members', 'Role changes', 'Event summary'] },
  ],
  retrieval: {
    requests: '9,412',
    avgRelevance: '88%',
    latency: '640ms',
    configs: [
      { id: 'cfg-hybrid', name: 'Hybrid + rerank (default)', relevance: 88, latency: '640ms', latencyScore: 72 },
      { id: 'cfg-vector', name: 'Vector only', relevance: 76, latency: '410ms', latencyScore: 84 },
      { id: 'cfg-hybrid-norerank', name: 'Hybrid, no rerank', relevance: 81, latency: '520ms', latencyScore: 78 },
    ],
  },
};

import { AlertCircle, CheckCircle2, CircleDollarSign, Database, FileText, Gauge, MessageSquare, ShieldCheck, UserRound, Zap } from 'lucide-react';
