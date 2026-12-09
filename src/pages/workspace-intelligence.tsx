import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Database,
  FileText,
  Gauge,
  Info,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { Panel } from '@/components/panel';
import { ModuleState } from '@/components/module-state';
import { DataTable, FilterBar, PageHeader, PendingNotice, StatePanel, StatusTag } from '@/components/ui';
import { MiniChart, BarChart, Donut } from '@/components/visuals';
import { Copilot } from '@/components/copilot';
import { demoApprovals, demoCollections, demoDocuments, demoMetrics, demoWorkflowSteps } from '@/data/demo';
import { useI18n } from '@/i18n/config';
import type { DemoState, Tone } from '@/types';
import type { StateActions } from '@/components/ui';

type Metric = typeof demoMetrics[number];

const METRIC_LABEL_KEYS: Record<string, string> = {
  'Total Queries': 'overview.metric.totalQueries',
  'Successful': 'overview.metric.successful',
  'Failed': 'overview.metric.failed',
  'Active Users': 'overview.metric.activeUsers',
  'Documents': 'overview.metric.documents',
  'Retrieval Success': 'overview.metric.retrievalSuccess',
  'Avg. Response': 'overview.metric.avgResponse',
  'Token Usage': 'overview.metric.tokenUsage',
  'Estimated Cost': 'overview.metric.estimatedCost',
  'System Health': 'overview.metric.systemHealth',
};

const WORKFLOW_STEP_LABEL_KEYS: Record<string, string> = {
  'Route intent': 'workflow.step.routeLabel',
  'Retrieve RAG': 'workflow.step.retrieveLabel',
  'Generate answer': 'workflow.step.generateLabel',
  'Finalize': 'workflow.step.finalizeLabel',
};

function MiniStat({ label, value, detail, icon: Icon, tone = 'blue' }: { label: string; value: string; detail: string; icon: LucideIcon; tone?: Tone }) {
  return (
    <div className="mini-stat">
      <div className={`mini-stat-icon ${tone}`}><Icon size={18} /></div>
      <div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
    </div>
  );
}

function MetricCard({ metric }: { metric: Metric }) {
  const { t } = useI18n();
  const { label, value, trend, trendType, icon: Icon, tone } = metric;
  const translatedLabel = METRIC_LABEL_KEYS[label] ? t(METRIC_LABEL_KEYS[label]) : label;
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={20} /></div>
      <div className="metric-info"><span>{translatedLabel}</span><strong>{value}</strong></div>
      {trend && (
        <div className={`metric-trend ${trendType}`}>
          {trendType === 'negative' ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{trend}
        </div>
      )}
    </article>
  );
}

export { MiniStat };

export function OverviewPage({ state, actions, notify, ragLive, openPage, orgName }: {
  state: DemoState;
  actions: StateActions;
  notify: (message: string) => void;
  ragLive: boolean;
  openPage: (page: string) => void;
  orgName: string;
}) {
  const { t } = useI18n();
  return (
    <>
      <div className="org-context-bar">
        <div><span className="eyebrow">{t('overview.orgEyebrow')}</span><strong>{orgName}</strong><span className="org-context-note">{t('overview.orgSwitchHint')}</span></div>
        <span className={`mode-pill ${ragLive ? 'live' : 'demo'}`}>{ragLive ? t('overview.liveConnected') : t('overview.demoStatic')}</span>
      </div>
      <div className="metrics-grid">
        <ModuleState state={state} actions={actions}>
          {demoMetrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
        </ModuleState>
        {state !== 'ready' && <div className="metrics-state"><StatePanel state={state} actions={actions} /></div>}
      </div>
      {state === 'ready' && (
        <>
          <div className="workspace-grid">
            <Copilot state={state} notify={notify} live={ragLive} />
            <div className="side-panels">
              <Panel className="knowledge-card">
                <div className="panel-header compact-header">
                  <div className="panel-title-group"><div className="title-icon blue-icon"><FileText size={18} /></div><h2>{t('overview.kbTitle')}</h2></div>
                  <button className="text-link" onClick={() => openPage('knowledge-base')}>{t('overview.viewAll')} <ArrowRight size={14} /></button>
                </div>
                <div className="knowledge-content">
                  <div className="document-count"><strong>950</strong><span>{t('overview.demoDocsCount')}</span></div>
                  <div className="index-status"><span className="status-check"><Check size={13} /></span><div><strong>{t('overview.indexPreview')}</strong><span>{t('overview.sampleStateOnly')}</span></div></div>
                  <MiniChart />
                </div>
              </Panel>
              <Panel className="retrieval-card">
                <div className="panel-header compact-header">
                  <div className="panel-title-group"><div className="title-icon purple-icon"><Gauge size={18} /></div><h2>{t('overview.retrievalTitle')}</h2></div>
                  <button className="text-link" onClick={() => openPage('rag-diagnostics')}>{t('common.details')} <ArrowRight size={14} /></button>
                </div>
                <div className="retrieval-content">
                  <Donut segments={[{ value: 61, color: 'var(--chart-1)' }, { value: 28, color: 'var(--chart-2)' }, { value: 11, color: 'var(--chart-track)' }]} centerLabel={t('common.demo')} centerSub={t('common.sample').toLowerCase()} />
                  <div className="retrieval-legend">
                    <div><i className="dot blue-dot" />RAG <strong>{t('overview.available')}</strong></div>
                    <div><i className="dot green-dot" />Hybrid <strong>{t('overview.notWired')}</strong></div>
                    <div><i className="dot sky-dot" />SQL <strong>{t('overview.notWired')}</strong></div>
                  </div>
                  <BarChart />
                </div>
              </Panel>
            </div>
          </div>
          <div className="overview-rows">
            <Panel>
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><FileText size={18} /></div><h2>{t('overview.docStatusTitle')}</h2></div>
                <button className="text-link" onClick={() => openPage('documents')}>{t('overview.allDocuments')} <ArrowRight size={14} /></button>
              </div>
              <DataTable
                columns={[t('docs.colDocument'), t('docs.colStatus'), t('docs.colUpdated')]}
                rows={demoDocuments.slice(0, 3).map((doc) => ({
                  key: doc.name,
                  cells: [<strong key="n">{doc.name}</strong>, <StatusTag key="s" status={doc.status} />, doc.updated],
                }))}
              />
            </Panel>
            <Panel>
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><MessageSquare size={18} /></div><h2>{t('overview.recentConversations')}</h2></div>
                <button className="text-link" onClick={() => openPage('chat-history')}>{t('overview.allHistory')} <ArrowRight size={14} /></button>
              </div>
              <div className="recent-chats">
                <div className="recent-chat-row"><Bot size={14} /><div><strong>{t('overview.chatItem1')}</strong><span>{t('overview.chatMeta1')}</span></div></div>
                <div className="recent-chat-row"><Bot size={14} /><div><strong>{t('overview.chatItem2')}</strong><span>{t('overview.chatMeta2')}</span></div></div>
                <div className="recent-chat-row"><Bot size={14} /><div><strong>{t('overview.chatItem3')}</strong><span>{t('overview.chatMeta3')}</span></div></div>
                <span className="table-footnote">{t('overview.chatHistoryFootnote')}</span>
              </div>
            </Panel>
            <Panel>
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><Activity size={18} /></div><h2>{t('overview.recentActivity')}</h2></div>
                <button className="text-link" onClick={() => openPage('workflow-monitor')}>{t('overview.monitor')} <ArrowRight size={14} /></button>
              </div>
              <WorkflowSteps compact />
            </Panel>
            <Panel>
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><BarChart3 size={18} /></div><h2>{t('overview.usageOverview')}</h2></div>
                <button className="text-link" onClick={() => openPage('usage-analytics')}>{t('common.details')} <ArrowRight size={14} /></button>
              </div>
              <div className="usage-strip">
                <div><strong>12,480</strong><span>{t('overview.queriesDemo')}</span></div>
                <div><strong>2.4M</strong><span>{t('overview.tokensDemo')}</span></div>
                <div><strong>$243.50</strong><span>{t('overview.estCostDemo')}</span></div>
              </div>
            </Panel>
          </div>
          <ApprovalSnapshot notify={notify} />
          <div className="lower-grid">
            <Panel className="security-card">
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><ShieldCheck size={18} /></div><h2>{t('overview.securityTitle')}</h2></div>
                <button className="text-link" onClick={() => openPage('security-center')}>{t('common.details')} <ArrowRight size={14} /></button>
              </div>
              <div className="security-content">
                <div className="security-list">
                  <div><CheckCircle2 size={15} /> {t('overview.securityItem1')}</div>
                  <div><CheckCircle2 size={15} /> {t('overview.securityItem2')}</div>
                  <div><Info size={15} /> {t('overview.securityItem3')}</div>
                </div>
                <div className="secure-badge"><div><ShieldCheck size={23} /></div><strong>{t('overview.previewBadge')}</strong><span>{t('overview.notCertification')}</span></div>
              </div>
            </Panel>
          </div>
        </>
      )}
    </>
  );
}

export function CopilotPage({ state, actions, notify, ragLive }: { state: DemoState; actions: StateActions; notify: (message: string) => void; ragLive: boolean }) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={Sparkles} eyebrow={t('section.workspace').toUpperCase()} title={t('nav.copilot')} description={t('copilotPage.description')} />
      <Copilot state={state} actions={actions} notify={notify} live={ragLive} />
    </Panel>
  );
}

export function ChatHistoryPage({ state, actions }: { state: DemoState; actions: StateActions }) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={MessageSquare} eyebrow={t('section.workspace').toUpperCase()} title={t('nav.chatHistory')} description={t('chatHistory.description')} />
      <ModuleState state={state} actions={actions}>
        <StatePanel state="unavailable" title={t('chatHistory.unavailableTitle')} message={t('chatHistory.unavailableMessage')} actions={actions} />
      </ModuleState>
    </Panel>
  );
}

export function DocumentsPage({ state, actions, notify }: { state: DemoState; actions: StateActions; notify: (message: string) => void }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);
  const filtered = demoDocuments
    .filter((doc) => (statusFilter === 'All' ? true : doc.status === statusFilter))
    .filter((doc) => `${doc.name} ${doc.owner} ${doc.type}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={FileText} eyebrow={t('section.knowledge').toUpperCase()} title={t('nav.documents')} description={t('docs.description')} action={t('docs.uploadAction')} onAction={() => notify(t('docs.uploadToast'))} />
      <ModuleState state={state} actions={actions}>
        <div className="module-stats">
          <MiniStat label={t('docs.statDocuments')} value="950" detail={t('docs.statDocumentsDetail')} icon={FileText} />
          <MiniStat label={t('docs.statIndexed')} value="924" detail={t('docs.sampleStatus')} icon={CheckCircle2} tone="green" />
          <MiniStat label={t('docs.statNeedsReview')} value="26" detail={t('docs.sampleStatus')} icon={AlertCircle} tone="orange" />
        </div>
        <FilterBar value={filter} onChange={setFilter} placeholder={t('docs.searchPlaceholder')}>
          <select className="status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label={t('docs.filterLabel')}>
            <option value="All">{t('common.all')}</option>
            <option value="Indexed">{t('status.indexed')}</option>
            <option value="Processing">{t('status.processing')}</option>
            <option value="Needs review">{t('status.needsReview')}</option>
          </select>
        </FilterBar>
        <DataTable
          columns={[t('docs.colDocument'), t('docs.colOwner'), t('docs.colUpdated'), t('docs.colStatus'), t('docs.colSize'), t('docs.colActions')]}
          rows={filtered.map((doc) => ({
            key: doc.name,
            cells: [
              <div className="table-document" key="doc"><div className="file-icon"><FileText size={16} /></div><div><strong>{doc.name}</strong><span>{doc.type}</span></div></div>,
              doc.owner,
              doc.updated,
              <StatusTag key="status" status={doc.status} />,
              doc.size,
              <button key="preview" className="text-link" onClick={() => setPreviewDoc(previewDoc === doc.name ? null : doc.name)}>{previewDoc === doc.name ? t('common.hide') : t('common.preview')}</button>,
            ],
          }))}
        />
        {previewDoc && filtered.some((doc) => doc.name === previewDoc) && (
          <div className="doc-preview">
            <strong>{previewDoc}</strong>
            <span>{t('docs.previewNote')}</span>
            {(() => {
              const doc = filtered.find((d) => d.name === previewDoc);
              return doc ? (
                <div className="doc-preview-meta">
                  <span>{t('docs.metaType', { value: doc.type })}</span>
                  <span>{t('docs.metaOwner', { value: doc.owner })}</span>
                  <span>{t('docs.metaSize', { value: doc.size })}</span>
                  <span>{t('docs.metaUpdated', { value: doc.updated })}</span>
                </div>
              ) : null;
            })()}
          </div>
        )}
      </ModuleState>
      <PendingNotice>{t('docs.pendingNotice')}</PendingNotice>
    </Panel>
  );
}

export function KnowledgeBasePage({ state, actions, openPage }: { state: DemoState; actions: StateActions; openPage: (page: string) => void }) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={Database} eyebrow={t('section.knowledge').toUpperCase()} title={t('nav.knowledgeBase')} description={t('kb.description')} />
      <ModuleState state={state} actions={actions}>
        <DataTable
          columns={[t('kb.colCollection'), t('kb.colDescription'), t('kb.colDocuments'), t('kb.colUpdated'), t('kb.colActions')]}
          rows={demoCollections.map((collection) => ({
            key: collection.id,
            cells: [
              <strong key="n">{collection.name}</strong>,
              collection.description,
              String(collection.documents),
              collection.updated,
              <button key="v" className="text-link" onClick={() => openPage('collections')}>{t('common.open')}</button>,
            ],
          }))}
        />
        <span className="table-footnote">{t('kb.footnote')}</span>
      </ModuleState>
    </Panel>
  );
}

export function CollectionsPage({ state, actions, notify }: { state: DemoState; actions: StateActions; notify: (message: string) => void }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoCollections.filter((collection) => collection.name.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Database} eyebrow={t('section.knowledge').toUpperCase()} title={t('nav.collections')} description={t('collections.description')} action={t('collections.newAction')} onAction={() => notify(t('collections.newToast'))} />
      <ModuleState state={state} actions={actions}>
        <FilterBar value={filter} onChange={setFilter} placeholder={t('collections.searchPlaceholder')} />
        <DataTable
          columns={[t('kb.colCollection'), t('kb.colDescription'), t('kb.colDocuments'), t('kb.colUpdated'), t('kb.colActions')]}
          rows={filtered.map((collection) => ({
            key: collection.id,
            cells: [
              <strong key="n">{collection.name}</strong>,
              collection.description,
              String(collection.documents),
              collection.updated,
              <button key="d" className="text-link" onClick={() => setOpenId(openId === collection.id ? null : collection.id)}>{openId === collection.id ? t('common.hideDetails') : t('common.details')}</button>,
            ],
          }))}
        />
        {openId && (() => {
          const collection = filtered.find((c) => c.id === openId);
          if (!collection) return null;
          return (
            <div className="collection-detail">
              <strong>{collection.name}</strong>
              <span>{collection.description}</span>
              <div className="collection-detail-meta">
                <span><FileText size={13} /> {t('collections.docsCount', { count: collection.documents })}</span>
                <span><CheckCircle2 size={13} /> {t('collections.indexingStatus')}</span>
                <span><Clock3 size={13} /> {t('collections.lastUpdated', { value: collection.updated })}</span>
              </div>
              <span>{t('collections.detailNote')}</span>
            </div>
          );
        })()}
        <span className="table-footnote">{t('collections.footnote')}</span>
      </ModuleState>
    </Panel>
  );
}

export function SearchRetrievalPage({ state, actions, notify, ragLive }: { state: DemoState; actions: StateActions; notify: (message: string) => void; ragLive: boolean }) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={Search} eyebrow={t('section.knowledge').toUpperCase()} title={t('nav.searchRetrieval')} description={t('search.description')} />
      <ModuleState state={state} actions={actions}>
        <Copilot state={state} notify={notify} live={ragLive} />
      </ModuleState>
    </Panel>
  );
}

function ApprovalSnapshot({ notify }: { notify: (message: string) => void }) {
  const { t } = useI18n();
  return (
    <Panel className="approval-card">
      <div className="panel-header compact-header">
        <div className="panel-title-group"><div className="title-icon blue-icon"><ClipboardCheck size={18} /></div><h2>{t('overview.sqlTitle')}</h2><span className="pending-pill">{t('overview.pendingCount', { count: demoApprovals.length })}</span></div>
      </div>
      <div className="approval-list">
        {demoApprovals.map((approval) => (
          <div className="approval-row" key={approval.id}>
            <div className="sql-icon"><Database size={16} /></div>
            <div className="approval-copy"><strong>{approval.title}</strong><span>{approval.sql}</span></div>
            <div className="approval-actions">
              <button className="approve-button" onClick={() => notify(t('overview.approvedToast'))}>{t('overview.approve')}</button>
              <button className="reject-button" onClick={() => notify(t('overview.rejectedToast'))}>{t('overview.reject')}</button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function WorkflowSteps({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  return (
    <div className={`workflow ${compact ? 'workflow-compact' : ''}`}>
      {demoWorkflowSteps.map((step, index) => {
        const label = WORKFLOW_STEP_LABEL_KEYS[step.label] ? t(WORKFLOW_STEP_LABEL_KEYS[step.label]) : step.label;
        return (
          <div className="workflow-step" key={step.label}>
            <div className={`workflow-node ${index === demoWorkflowSteps.length - 1 ? 'current' : ''}`}>{index === demoWorkflowSteps.length - 1 ? <Bot size={15} /> : <Check size={15} />}</div>
            <span>{label.split(' ').map((line, i) => <span key={`${line}-${i}`}>{line}<br /></span>)}</span>
            {index < demoWorkflowSteps.length - 1 && <div className="workflow-line" />}
          </div>
        );
      })}
    </div>
  );
}
