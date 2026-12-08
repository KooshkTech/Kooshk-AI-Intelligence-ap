import { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock3,
  Cpu,
  Database,
  FileText,
  Filter,
  FlaskConical,
  Gauge,
  Globe,
  Info,
  Layers,
  Network,
  Search,
  Server,
  Sparkles,
  Timer,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { Panel } from '@/components/panel';
import { ModuleState } from '@/components/module-state';
import { DataTable, FilterBar, PageHeader, PendingNotice, StatePanel } from '@/components/ui';
import { MiniChart, BarChart, Donut } from '@/components/visuals';
import { demoAnalyticsData, demoDocuments } from '@/data/demo';
import type { PageContext } from '@/pages/registry';

const DATE_RANGES = ['Last 7 days', 'Last 30 days', 'Last quarter'] as const;

function RangeBar({ notice = 'Date ranges filter the demo rows below; no live query is performed.' }: { notice?: string }) {
  const [range, setRange] = useState<(typeof DATE_RANGES)[number]>('Last 7 days');
  return (
    <div className="range-bar">
      <div className="range-options" role="group" aria-label="Date range">
        {DATE_RANGES.map((option) => (
          <button key={option} className={`range-option ${range === option ? 'selected' : ''}`} onClick={() => setRange(option)}>{option}</button>
        ))}
      </div>
      <span className="range-note"><Filter size={12} /> {notice}</span>
    </div>
  );
}

function DemoStrip({ children }: { children: string }) {
  return <div className="demo-strip"><Info size={14} /> {children}</div>;
}

function UnavailableGrid({ items }: { items: { label: string; reason: string }[] }) {
  return (
    <div className="unavailable-grid">
      {items.map((item) => (
        <div className="unavailable-cell" key={item.label}>
          <div><span>{item.label}</span><strong>Unavailable</strong></div>
          <small>{item.reason}</small>
        </div>
      ))}
    </div>
  );
}

export function ProcessingDocumentsPage({ state, actions }: PageContext) {
  const processing = demoDocuments.filter((doc) => doc.status !== 'Indexed');
  return (
    <Panel className="page-panel">
      <PageHeader icon={Sparkles} eyebrow="KNOWLEDGE MANAGEMENT" title="Processing Queue" description="Documents currently being processed or awaiting review (demo sample)." />
      <ModuleState state={state} actions={actions}>
        {processing.length > 0 ? (
          <DataTable
            columns={['Document', 'Owner', 'Status', 'Updated']}
            rows={processing.map((doc) => ({
              key: doc.name,
              cells: [<strong key="name">{doc.name}</strong>, doc.owner, <StatusTag key="s" status={doc.status} />, doc.updated],
            }))}
          />
        ) : (
          <StatePanel state="empty" title="Nothing processing" message="All demo documents are indexed." actions={actions} />
        )}
      </ModuleState>
      <PendingNotice>Real processing status requires a verified document pipeline contract.</PendingNotice>
    </Panel>
  );
}

export function LiveActivityPage({ state, actions }: PageContext) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Network} eyebrow="INTELLIGENCE" title="Live Activity" description="Real-time activity feed." />
      <ModuleState state={state} actions={actions}>
        <StatePanel state="unavailable" title="Live activity is not connected yet" message="Streaming activity requires a verified backend event contract." actions={actions} />
      </ModuleState>
    </Panel>
  );
}

export function AlertsPage({ state, actions }: PageContext) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={AlertCircle} eyebrow="ANALYTICS" title="Alerts" description="Threshold and anomaly alerts." />
      <ModuleState state={state} actions={actions}>
        <StatePanel state="empty" title="No alerts configured" message="Alert rules will appear here once the alerting contract is connected." actions={actions} />
      </ModuleState>
      <PendingNotice>Alert evaluation is a backend capability that is not connected yet.</PendingNotice>
    </Panel>
  );
}

export function UsageAnalyticsPage({ state, actions, notify }: PageContext) {
  const [filter, setFilter] = useState('');
  const usage = demoAnalyticsData.usage;
  const history = usage.history.filter((row) => `${row.day} ${row.requests} ${row.tokens}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={BarChart3} eyebrow="ANALYTICS" title="Usage Analytics" description="Consumption overview with sample data clearly separated from anything the backend actually measures." />
      <ModuleState state={state} actions={actions}>
        <DemoStrip>All numbers on this page are demo samples. No usage-metering endpoint is connected, so nothing here reflects your deployment.</DemoStrip>
        <RangeBar />

        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Network size={18} /></div><div><span>Total AI requests (demo)</span><strong>{usage.totalRequests}</strong><small>Sample period</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><Zap size={18} /></div><div><span>Token consumption (demo)</span><strong>{usage.tokens}</strong><small>Sample period</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><Database size={18} /></div><div><span>Cache hit rate (demo)</span><strong>{usage.cacheHitRate}</strong><small>Not measured live</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon purple"><TrendingUp size={18} /></div><div><span>Est. cost / savings (demo)</span><strong>{usage.cost}</strong><small>Savings not verifiable</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Daily &amp; monthly usage trends</h3><p>Illustrative shape only — no live series exists until a metering contract is verified.</p></div>
            <span className="mode-pill demo">Demo chart</span>
          </div>
          <div className="chart-pair">
            <div className="chart-block"><MiniChart label="Illustrative daily requests" /><span>Daily requests (sample)</span></div>
            <div className="chart-block"><BarChart label="Illustrative monthly token distribution" /><span>Monthly tokens (sample)</span></div>
          </div>
        </div>

        <div className="compare-grid">
          <div className="compare-column">
            <div className="compare-head"><strong>Usage by organization</strong><span className="mode-pill demo">Demo</span></div>
            <DataTable
              columns={['Organization', 'Requests', 'Share']}
              rows={usage.byOrg.map((org) => ({
                key: org.name,
                cells: [<strong key="n">{org.name}</strong>, org.requests, <div key="s" className="score-track"><div className="score-fill good" style={{ width: `${org.share}%` }} /></div>],
              }))}
            />
          </div>
          <div className="compare-column">
            <div className="compare-head"><strong>Usage by model</strong><span className="mode-pill demo">Demo</span></div>
            <div className="unavailable-note"><Info size={14} /> The backend does not yet report which models served requests, so the model breakdown is intentionally left empty rather than guessed.</div>
            <StatePanel state="empty" title="No model breakdown available" message="Model-level usage will appear once the backend meters and reports it." />
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Usage history</h3><p>Sample daily rows. A verified metering contract will replace these with real records.</p></div>
          </div>
          <FilterBar value={filter} onChange={setFilter} placeholder="Search usage history" />
          <DataTable
            columns={['Day', 'Requests', 'Tokens', 'Est. cost', 'Cache hits']}
            rows={history.map((row) => ({
              key: row.day,
              cells: [<strong key="d">{row.day}</strong>, row.requests, row.tokens, row.cost, row.cacheHits],
            }))}
          />
        </div>

        <PendingNotice>Total requests, token accounting, cache hit rates, cost/savings, and per-organization metering all require a verified backend usage contract. Until then every value above is a labeled sample.</PendingNotice>
      </ModuleState>
      {notify ? null : null}
    </Panel>
  );
}

export function PerformancePage({ state, actions }: PageContext) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Gauge} eyebrow="ANALYTICS" title="Performance" description="Latency, throughput, and reliability signals — shown only when the backend actually reports them." />
      <ModuleState state={state} actions={actions}>
        <DemoStrip>No performance endpoint is verified, so every panel below stays empty instead of showing plausible-looking numbers.</DemoStrip>

        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Timer size={18} /></div><div><span>API response time</span><strong>—</strong><small>Not measured</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon purple"><Cpu size={18} /></div><div><span>Throughput</span><strong>—</strong><small>Not measured</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><AlertCircle size={18} /></div><div><span>Error rate</span><strong>—</strong><small>Not measured</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Latency percentiles (P50 / P95 / P99)</h3><p>Percentile breakdowns will render here from real measurements.</p></div>
            <span className="mode-pill demo">Awaiting data</span>
          </div>
          <div className="unavailable-note"><Info size={14} /> Percentiles, averages, and trends require backend instrumentation that is not connected yet. Estimated latencies are deliberately not shown.</div>
          <UnavailableGrid items={[
            { label: 'Average latency', reason: 'Requires verified timing telemetry' },
            { label: 'P95 / P99 latency', reason: 'Requires verified timing telemetry' },
            { label: 'Request throughput', reason: 'Requires verified counters' },
            { label: 'Failed requests', reason: 'Requires verified error reporting' },
          ]} />
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Service health indicators</h3><p>Static view of what the platform depends on. No health endpoint is verified.</p></div>
          </div>
          <div className="health-grid">
            {['FastAPI service', 'PostgreSQL', 'Qdrant', 'Redis', 'LangGraph workers'].map((service) => (
              <div className="health-row" key={service}>
                <div className="cache-icon"><Server size={16} /></div>
                <div><strong>{service}</strong><span>Status requires a verified health endpoint</span></div>
                <strong className="cache-value">Unknown</strong>
              </div>
            ))}
          </div>
        </div>

        <PendingNotice>When a performance contract exists, this page will show measured latency percentiles, throughput, error rates, and trends — never estimates.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function ReportsPage({ state, actions, notify }: PageContext) {
  const [category, setCategory] = useState('All');
  const [filter, setFilter] = useState('');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const reports = demoAnalyticsData.reports;
  const categories = ['All', ...new Set(reports.map((report) => report.category))];
  const filtered = reports
    .filter((report) => (category === 'All' ? true : report.category === category))
    .filter((report) => `${report.name} ${report.category}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader
        icon={FileText}
        eyebrow="ANALYTICS"
        title="Enterprise Reports"
        description="Report definitions and previews. Generating and downloading reports needs a backend contract, so export is intentionally inert."
        action="Generate report"
        onAction={() => notify('Report generation requires a verified backend contract — nothing was generated')}
      />
      <ModuleState state={state} actions={actions}>
        <DemoStrip>All report rows are demo definitions. No report has ever been generated, and no file can be downloaded from this page yet.</DemoStrip>
        <RangeBar notice="The selected range will apply to real report generation once a backend contract exists." />

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Report categories</h3><p>Four planned report families.</p></div>
          </div>
          <div className="category-grid">
            <div className="category-card"><Globe size={16} /><strong>Usage reports</strong><span>Consumption by period and org</span></div>
            <div className="category-card"><Search size={16} /><strong>RAG performance reports</strong><span>Retrieval and citation quality</span></div>
            <div className="category-card"><FlaskConical size={16} /><strong>AI evaluation reports</strong><span>Score history across datasets</span></div>
            <div className="category-card"><Database size={16} /><strong>Organization reports</strong><span>Members, roles, and activity</span></div>
          </div>
        </div>

        <FilterBar value={filter} onChange={setFilter} placeholder="Search reports">
          <select className="status-filter" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
            {categories.map((option) => <option key={option}>{option}</option>)}
          </select>
        </FilterBar>
        <DataTable
          columns={['Report', 'Category', 'Period', 'Status', 'Actions']}
          rows={filtered.map((report) => ({
            key: report.id,
            cells: [
              <div className="table-document" key="n"><div className="file-icon"><FileText size={15} /></div><div><strong>{report.name}</strong><span>{report.id}</span></div></div>,
              report.category,
              report.period,
              <span key="s" className="not-instrumented">{report.status}</span>,
              <div key="a" className="table-actions">
                <button className="text-link" onClick={() => setPreviewId(previewId === report.id ? null : report.id)}>{previewId === report.id ? 'Hide preview' : 'Preview'}</button>
                <button className="text-link" onClick={() => notify(`Export for ${report.name} is unavailable — no report service is connected yet`)}>Export</button>
              </div>,
            ],
          }))}
        />
        {previewId && (() => {
          const report = filtered.find((item) => item.id === previewId);
          if (!report) return null;
          return (
            <div className="report-preview">
              <div className="execution-detail-head"><strong>{report.name}</strong><span className="not-instrumented">Preview · sample layout</span></div>
              <span>{report.description}</span>
              <div className="report-preview-body">
                <div><span>Sections</span><strong>{report.sections.join(' · ')}</strong></div>
                <div><span>Data basis</span><strong>Demo sample — no live measurement feeds this preview</strong></div>
              </div>
            </div>
          );
        })()}

        <PendingNotice>Report generation, scheduling, previews of real data, and export/download all require a verified backend reporting contract. The Export button explains this instead of pretending to download a file.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function RetrievalAnalyticsPage({ state, actions, ragLive }: PageContext) {
  const [compareA, setCompareA] = useState<string | null>(null);
  const [compareB, setCompareB] = useState<string | null>(null);
  const retrieval = demoAnalyticsData.retrieval;
  return (
    <Panel className="page-panel">
      <PageHeader icon={TrendingUp} eyebrow="INTELLIGENCE" title="Retrieval Analytics" description="Retrieval volume, distributions, and quality trends — measured values only, with sample data labeled." />
      <ModuleState state={state} actions={actions}>
        <DemoStrip>Retrieval telemetry is not connected. Volume, distributions, and trends below are demo samples; the comparison interface is interactive but compares sample runs.</DemoStrip>
        <RangeBar />

        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Search size={18} /></div><div><span>Retrieval requests (demo)</span><strong>{retrieval.requests}</strong><small>Sample period</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><CheckCircle2 size={18} /></div><div><span>Avg. relevance (demo)</span><strong>{retrieval.avgRelevance}</strong><small>Not measured live</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><Clock3 size={18} /></div><div><span>Retrieval latency (demo)</span><strong>{retrieval.latency}</strong><small>Not measured live</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon purple"><Layers size={18} /></div><div><span>Chunks indexed</span><strong>Unknown</strong><small>Backend does not report</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Search result &amp; source distribution</h3><p>Illustrative distributions from the demo corpus.</p></div>
            <span className="mode-pill demo">Demo chart</span>
          </div>
          <div className="retrieval-charts">
            <div className="chart-block">
              <Donut segments={[{ value: 54, color: '#1e6df2' }, { value: 27, color: '#19ad69' }, { value: 12, color: '#e0a021' }, { value: 7, color: '#dfe8f8' }]} centerLabel="Demo" centerSub="sources" />
              <div className="retrieval-legend">
                <div><i className="dot blue-dot" />Runbooks <strong>54%</strong></div>
                <div><i className="dot green-dot" />Standards <strong>27%</strong></div>
                <div><i className="dot orange-dot" />Policies <strong>12%</strong></div>
                <div><i className="dot sky-dot" />Other <strong>7%</strong></div>
              </div>
            </div>
            <div className="chart-block"><BarChart label="Illustrative search result count distribution" values={[30, 48, 62, 74, 68, 55, 40, 26]} /><span>Results per query (sample)</span></div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Search quality trends</h3><p>Relevance over time — sample shape until telemetry is verified.</p></div>
            <MiniChart label="Illustrative relevance trend" />
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Retrieval comparison</h3><p>Compare two saved retrieval configurations. The interface works; the data behind it is sample data.</p></div>
          </div>
          <div className="compare-grid">
            <div className="compare-column">
              <div className="compare-head"><strong>Configuration A</strong>
                <select value={compareA ?? ''} onChange={(event) => setCompareA(event.target.value)} aria-label="Choose configuration A">
                  <option value="">Choose…</option>
                  {retrieval.configs.map((config) => <option key={config.id} value={config.id}>{config.name}</option>)}
                </select>
              </div>
              {compareA ? (() => { const config = retrieval.configs.find((item) => item.id === compareA)!; return (
                <>
                  <div className="score-row"><span>Sample relevance</span><div className="score-track"><div className="score-fill good" style={{ width: `${config.relevance}%` }} /></div><strong>{config.relevance}%</strong></div>
                  <div className="score-row"><span>Sample latency</span><div className="score-track"><div className="score-fill fair" style={{ width: `${config.latencyScore}%` }} /></div><strong>{config.latency}</strong></div>
                </>
              ); })() : <div className="compare-placeholder"><span>Select a configuration to see sample scores.</span></div>}
            </div>
            <div className="compare-column">
              <div className="compare-head"><strong>Configuration B</strong>
                <select value={compareB ?? ''} onChange={(event) => setCompareB(event.target.value)} aria-label="Choose configuration B">
                  <option value="">Choose…</option>
                  {retrieval.configs.map((config) => <option key={config.id} value={config.id}>{config.name}</option>)}
                </select>
              </div>
              {compareB ? (() => { const config = retrieval.configs.find((item) => item.id === compareB)!; return (
                <>
                  <div className="score-row"><span>Sample relevance</span><div className="score-track"><div className="score-fill good" style={{ width: `${config.relevance}%` }} /></div><strong>{config.relevance}%</strong></div>
                  <div className="score-row"><span>Sample latency</span><div className="score-track"><div className="score-fill fair" style={{ width: `${config.latencyScore}%` }} /></div><strong>{config.latency}</strong></div>
                </>
              ); })() : <div className="compare-placeholder"><span>Select a configuration to see sample scores.</span></div>}
            </div>
          </div>
          <span className="table-footnote">Chunk statistics (sizes, overlap, embedding model) are backend configuration not yet exposed, so that panel is omitted rather than filled with guesses.</span>
        </div>

        <PendingNotice>Retrieval volume, relevance, latency, and per-source distributions require a verified telemetry contract. {ragLive ? 'Live /query works, but it does not return these measurements.' : 'Live /query is also not connected in this session.'}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}
