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
import type { DemoState, Tone } from '@/types';
import type { StateActions } from '@/components/ui';

type Metric = typeof demoMetrics[number];

function MiniStat({ label, value, detail, icon: Icon, tone = 'blue' }: { label: string; value: string; detail: string; icon: LucideIcon; tone?: Tone }) {
  return (
    <div className="mini-stat">
      <div className={`mini-stat-icon ${tone}`}><Icon size={18} /></div>
      <div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
    </div>
  );
}

function MetricCard({ metric }: { metric: Metric }) {
  const { label, value, trend, trendType, icon: Icon, tone } = metric;
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={20} /></div>
      <div className="metric-info"><span>{label}</span><strong>{value}</strong></div>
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
  return (
    <>
      <div className="org-context-bar">
        <div><span className="eyebrow">ORGANIZATION</span><strong>{orgName}</strong><span className="org-context-note">Sample organization — tenant switching is display-only until the backend serves real organization data.</span></div>
        <span className={`mode-pill ${ragLive ? 'live' : 'demo'}`}>{ragLive ? 'Live · /query connected' : 'Demo · static data'}</span>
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
                  <div className="panel-title-group"><div className="title-icon blue-icon"><FileText size={18} /></div><h2>Knowledge Base</h2></div>
                  <button className="text-link" onClick={() => openPage('knowledge-base')}>View all <ArrowRight size={14} /></button>
                </div>
                <div className="knowledge-content">
                  <div className="document-count"><strong>950</strong><span>Demo documents</span></div>
                  <div className="index-status"><span className="status-check"><Check size={13} /></span><div><strong>Index preview</strong><span>Sample state only</span></div></div>
                  <MiniChart />
                </div>
              </Panel>
              <Panel className="retrieval-card">
                <div className="panel-header compact-header">
                  <div className="panel-title-group"><div className="title-icon purple-icon"><Gauge size={18} /></div><h2>Retrieval</h2></div>
                  <button className="text-link" onClick={() => openPage('rag-diagnostics')}>Details <ArrowRight size={14} /></button>
                </div>
                <div className="retrieval-content">
                  <Donut segments={[{ value: 61, color: '#1e6df2' }, { value: 28, color: '#19ad69' }, { value: 11, color: '#dfe8f8' }]} centerLabel="Demo" centerSub="sample" />
                  <div className="retrieval-legend">
                    <div><i className="dot blue-dot" />RAG <strong>Available</strong></div>
                    <div><i className="dot green-dot" />Hybrid <strong>Not wired</strong></div>
                    <div><i className="dot sky-dot" />SQL <strong>Not wired</strong></div>
                  </div>
                  <BarChart />
                </div>
              </Panel>
            </div>
          </div>
          <div className="overview-rows">
            <Panel>
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><FileText size={18} /></div><h2>Document processing status</h2></div>
                <button className="text-link" onClick={() => openPage('documents')}>All documents <ArrowRight size={14} /></button>
              </div>
              <DataTable
                columns={['Document', 'Status', 'Updated']}
                rows={demoDocuments.slice(0, 3).map((doc) => ({
                  key: doc.name,
                  cells: [<strong key="n">{doc.name}</strong>, <StatusTag key="s" status={doc.status} />, doc.updated],
                }))}
              />
            </Panel>
            <Panel>
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><MessageSquare size={18} /></div><h2>Recent conversations</h2></div>
                <button className="text-link" onClick={() => openPage('chat-history')}>All history <ArrowRight size={14} /></button>
              </div>
              <div className="recent-chats">
                <div className="recent-chat-row"><Bot size={14} /><div><strong>Incident response summary</strong><span>Today, 09:44 · demo session</span></div></div>
                <div className="recent-chat-row"><Bot size={14} /><div><strong>Retrieval quality comparison</strong><span>Today, 08:12 · demo session</span></div></div>
                <div className="recent-chat-row"><Bot size={14} /><div><strong>Customer data policy question</strong><span>Yesterday · demo session</span></div></div>
                <span className="table-footnote">Chat history persistence requires a verified backend contract — entries above are illustrative.</span>
              </div>
            </Panel>
            <Panel>
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><Activity size={18} /></div><h2>Recent AI activity</h2></div>
                <button className="text-link" onClick={() => openPage('workflow-monitor')}>Monitor <ArrowRight size={14} /></button>
              </div>
              <WorkflowSteps compact />
            </Panel>
            <Panel>
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><BarChart3 size={18} /></div><h2>Usage overview</h2></div>
                <button className="text-link" onClick={() => openPage('usage-analytics')}>Details <ArrowRight size={14} /></button>
              </div>
              <div className="usage-strip">
                <div><strong>12,480</strong><span>Queries (demo)</span></div>
                <div><strong>2.4M</strong><span>Tokens (demo)</span></div>
                <div><strong>$243.50</strong><span>Est. cost (demo)</span></div>
              </div>
            </Panel>
          </div>
          <ApprovalSnapshot notify={notify} />
          <div className="lower-grid">
            <Panel className="security-card">
              <div className="panel-header compact-header">
                <div className="panel-title-group"><div className="title-icon blue-icon"><ShieldCheck size={18} /></div><h2>Security</h2></div>
                <button className="text-link" onClick={() => openPage('security-center')}>Details <ArrowRight size={14} /></button>
              </div>
              <div className="security-content">
                <div className="security-list">
                  <div><CheckCircle2 size={15} /> Demo authentication state</div>
                  <div><CheckCircle2 size={15} /> Input protection preview</div>
                  <div><Info size={15} /> Live events not connected</div>
                </div>
                <div className="secure-badge"><div><ShieldCheck size={23} /></div><strong>Preview</strong><span>Not a certification</span></div>
              </div>
            </Panel>
          </div>
        </>
      )}
    </>
  );
}

export function CopilotPage({ state, actions, notify, ragLive }: { state: DemoState; actions: StateActions; notify: (message: string) => void; ragLive: boolean }) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Sparkles} eyebrow="WORKSPACE" title="AI Copilot" description="Chat with your organization's knowledge. In demo mode nothing is sent to any server." />
      <Copilot state={state} actions={actions} notify={notify} live={ragLive} />
    </Panel>
  );
}

export function ChatHistoryPage({ state, actions }: { state: DemoState; actions: StateActions }) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={MessageSquare} eyebrow="WORKSPACE" title="Chat History" description="Past conversations with the AI Copilot." />
      <ModuleState state={state} actions={actions}>
        <StatePanel state="unavailable" title="Chat history is not connected yet" message="The backend conversation store has no verified contract. Past sessions will appear here once connected." actions={actions} />
      </ModuleState>
    </Panel>
  );
}

export function DocumentsPage({ state, actions, notify }: { state: DemoState; actions: StateActions; notify: (message: string) => void }) {
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);
  const filtered = demoDocuments
    .filter((doc) => (statusFilter === 'All' ? true : doc.status === statusFilter))
    .filter((doc) => `${doc.name} ${doc.owner} ${doc.type}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={FileText} eyebrow="KNOWLEDGE MANAGEMENT" title="Documents" description="Browse the document library available to the retrieval layer." action="Upload document" onAction={() => notify('Document upload requires a verified backend contract — this button cannot upload anything yet')} />
      <ModuleState state={state} actions={actions}>
        <div className="module-stats">
          <MiniStat label="Documents" value="950" detail="Demo preview" icon={FileText} />
          <MiniStat label="Indexed" value="924" detail="Sample status" icon={CheckCircle2} tone="green" />
          <MiniStat label="Needs review" value="26" detail="Sample status" icon={AlertCircle} tone="orange" />
        </div>
        <FilterBar value={filter} onChange={setFilter} placeholder="Search documents">
          <select className="status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
            <option>All</option><option>Indexed</option><option>Processing</option><option>Needs review</option>
          </select>
        </FilterBar>
        <DataTable
          columns={['Document', 'Owner', 'Updated', 'Status', 'Size', 'Actions']}
          rows={filtered.map((doc) => ({
            key: doc.name,
            cells: [
              <div className="table-document" key="doc"><div className="file-icon"><FileText size={16} /></div><div><strong>{doc.name}</strong><span>{doc.type}</span></div></div>,
              doc.owner,
              doc.updated,
              <StatusTag key="status" status={doc.status} />,
              doc.size,
              <button key="preview" className="text-link" onClick={() => setPreviewDoc(previewDoc === doc.name ? null : doc.name)}>{previewDoc === doc.name ? 'Hide' : 'Preview'}</button>,
            ],
          }))}
        />
        {previewDoc && filtered.some((doc) => doc.name === previewDoc) && (
          <div className="doc-preview">
            <strong>{previewDoc}</strong>
            <span>Preview requires the document content service, which is not connected yet. Metadata shown here comes from the demo sample.</span>
            {(() => { const doc = filtered.find((d) => d.name === previewDoc); return doc ? <div className="doc-preview-meta"><span>Type: {doc.type}</span><span>Owner: {doc.owner}</span><span>Size: {doc.size}</span><span>Updated: {doc.updated}</span></div> : null; })()}
          </div>
        )}
      </ModuleState>
      <PendingNotice>Upload, processing, indexing, and deletion controls stay unavailable until their API contracts are verified. The upload button explains this honestly when clicked.</PendingNotice>
    </Panel>
  );
}

export function KnowledgeBasePage({ state, actions, openPage }: { state: DemoState; actions: StateActions; openPage: (page: string) => void }) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Database} eyebrow="KNOWLEDGE MANAGEMENT" title="Knowledge Base" description="Collections of indexed documents that power retrieval." />
      <ModuleState state={state} actions={actions}>
        <DataTable
          columns={['Collection', 'Description', 'Documents', 'Updated', 'Actions']}
          rows={demoCollections.map((collection) => ({
            key: collection.id,
            cells: [
              <strong key="n">{collection.name}</strong>,
              collection.description,
              String(collection.documents),
              collection.updated,
              <button key="v" className="text-link" onClick={() => openPage('collections')}>Open</button>,
            ],
          }))}
        />
        <span className="table-footnote">Demo collections — sample data only. Managing knowledge bases (create, delete, re-index) is a backend capability that is not connected yet.</span>
      </ModuleState>
    </Panel>
  );
}

export function CollectionsPage({ state, actions, notify }: { state: DemoState; actions: StateActions; notify: (message: string) => void }) {
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoCollections.filter((collection) => collection.name.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Database} eyebrow="KNOWLEDGE MANAGEMENT" title="Collections" description="Group documents into curated collections. Demo sample data only." action="New collection" onAction={() => notify('Creating collections requires a verified backend contract — this button cannot create anything yet')} />
      <ModuleState state={state} actions={actions}>
        <FilterBar value={filter} onChange={setFilter} placeholder="Search collections" />
        <DataTable
          columns={['Collection', 'Description', 'Documents', 'Updated', 'Actions']}
          rows={filtered.map((collection) => ({
            key: collection.id,
            cells: [
              <strong key="n">{collection.name}</strong>,
              collection.description,
              String(collection.documents),
              collection.updated,
              <button key="d" className="text-link" onClick={() => setOpenId(openId === collection.id ? null : collection.id)}>{openId === collection.id ? 'Hide details' : 'Details'}</button>,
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
                <span><FileText size={13} /> {collection.documents} documents (sample)</span>
                <span><CheckCircle2 size={13} /> Indexing status: not connected</span>
                <span><Clock3 size={13} /> Last updated: {collection.updated}</span>
              </div>
              <span>Collection-level indexing status, document membership, and per-collection search all require verified backend contracts.</span>
            </div>
          );
        })()}
        <span className="table-footnote">Demo collections — sample data only.</span>
      </ModuleState>
    </Panel>
  );
}

export function SearchRetrievalPage({ state, actions, notify, ragLive }: { state: DemoState; actions: StateActions; notify: (message: string) => void; ragLive: boolean }) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Search} eyebrow="KNOWLEDGE MANAGEMENT" title="Search & Retrieval" description="Test retrieval directly. Live queries use the same endpoint as the AI Copilot." />
      <ModuleState state={state} actions={actions}>
        <Copilot state={state} notify={notify} live={ragLive} />
      </ModuleState>
    </Panel>
  );
}

function ApprovalSnapshot({ notify }: { notify: (message: string) => void }) {
  return (
    <Panel className="approval-card">
      <div className="panel-header compact-header">
        <div className="panel-title-group"><div className="title-icon blue-icon"><ClipboardCheck size={18} /></div><h2>SQL Approval Center</h2><span className="pending-pill">2 Pending</span></div>
      </div>
      <div className="approval-list">
        {demoApprovals.map((approval) => (
          <div className="approval-row" key={approval.id}>
            <div className="sql-icon"><Database size={16} /></div>
            <div className="approval-copy"><strong>{approval.title}</strong><span>{approval.sql}</span></div>
            <div className="approval-actions">
              <button className="approve-button" onClick={() => notify('Approval recorded in demo preview — no SQL executed')}>Approve</button>
              <button className="reject-button" onClick={() => notify('Rejection recorded in demo preview — no SQL executed')}>Reject</button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function WorkflowSteps({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`workflow ${compact ? 'workflow-compact' : ''}`}>
      {demoWorkflowSteps.map((step, index) => (
        <div className="workflow-step" key={step.label}>
          <div className={`workflow-node ${index === demoWorkflowSteps.length - 1 ? 'current' : ''}`}>{index === demoWorkflowSteps.length - 1 ? <Bot size={15} /> : <Check size={15} />}</div>
          <span>{step.label.split(' ').map((line) => <span key={line}>{line}<br /></span>)}</span>
          {index < demoWorkflowSteps.length - 1 && <div className="workflow-line" />}
        </div>
      ))}
    </div>
  );
}
