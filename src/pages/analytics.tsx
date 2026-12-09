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
import { DataTable, FilterBar, PageHeader, PendingNotice, StatePanel, StatusTag } from '@/components/ui';
import { MiniChart, BarChart, Donut } from '@/components/visuals';
import { demoAnalyticsData, demoDocuments } from '@/data/demo';
import { useI18n } from '@/i18n/config';
import type { PageContext } from '@/pages/registry';

const DATE_RANGE_KEYS = [
  { id: '7d', key: 'analytics.range7' },
  { id: '30d', key: 'analytics.range30' },
  { id: 'quarter', key: 'analytics.rangeQuarter' },
] as const;

function RangeBar({ notice }: { notice?: string }) {
  const { t } = useI18n();
  const [range, setRange] = useState<(typeof DATE_RANGE_KEYS)[number]['id']>('7d');
  return (
    <div className="range-bar">
      <div className="range-options" role="group" aria-label={t('analytics.rangeLabel')}>
        {DATE_RANGE_KEYS.map((option) => (
          <button key={option.id} className={`range-option ${range === option.id ? 'selected' : ''}`} onClick={() => setRange(option.id)}>{t(option.key)}</button>
        ))}
      </div>
      <span className="range-note"><Filter size={12} /> {notice ?? t('analytics.rangeNotice')}</span>
    </div>
  );
}

function DemoStrip({ children }: { children: string }) {
  return <div className="demo-strip"><Info size={14} /> {children}</div>;
}

function UnavailableGrid({ items }: { items: { label: string; reason: string }[] }) {
  const { t } = useI18n();
  return (
    <div className="unavailable-grid">
      {items.map((item) => (
        <div className="unavailable-cell" key={item.label}>
          <div><span>{item.label}</span><strong>{t('common.unavailable')}</strong></div>
          <small>{item.reason}</small>
        </div>
      ))}
    </div>
  );
}

export function ProcessingDocumentsPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  const processing = demoDocuments.filter((doc) => doc.status !== 'Indexed');
  return (
    <Panel className="page-panel">
      <PageHeader icon={Sparkles} eyebrow={t('section.knowledge').toUpperCase()} title={t('analytics.processingTitle')} description={t('analytics.processingDesc')} />
      <ModuleState state={state} actions={actions}>
        {processing.length > 0 ? (
          <DataTable
            columns={[t('docs.colDocument'), t('docs.colOwner'), t('docs.colStatus'), t('docs.colUpdated')]}
            rows={processing.map((doc) => ({
              key: doc.name,
              cells: [<strong key="name">{doc.name}</strong>, doc.owner, <StatusTag key="s" status={doc.status} />, doc.updated],
            }))}
          />
        ) : (
          <StatePanel state="empty" title={t('analytics.processingEmptyTitle')} message={t('analytics.processingEmptyMsg')} actions={actions} />
        )}
      </ModuleState>
      <PendingNotice>{t('analytics.processingPending')}</PendingNotice>
    </Panel>
  );
}

export function LiveActivityPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={Network} eyebrow={t('section.intelligence').toUpperCase()} title={t('nav.liveActivity')} description={t('analytics.liveActivityDesc')} />
      <ModuleState state={state} actions={actions}>
        <StatePanel state="unavailable" title={t('analytics.liveActivityUnavailTitle')} message={t('analytics.liveActivityUnavailMsg')} actions={actions} />
      </ModuleState>
    </Panel>
  );
}

export function AlertsPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={AlertCircle} eyebrow={t('section.analytics').toUpperCase()} title={t('nav.alerts')} description={t('analytics.alertsDesc')} />
      <ModuleState state={state} actions={actions}>
        <StatePanel state="empty" title={t('analytics.alertsEmptyTitle')} message={t('analytics.alertsEmptyMsg')} actions={actions} />
      </ModuleState>
      <PendingNotice>{t('analytics.alertsPending')}</PendingNotice>
    </Panel>
  );
}

export function UsageAnalyticsPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const usage = demoAnalyticsData.usage;
  const history = usage.history.filter((row) => `${row.day} ${row.requests} ${row.tokens}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={BarChart3} eyebrow={t('section.analytics').toUpperCase()} title={t('nav.usageAnalytics')} description={t('analytics.usageDesc')} />
      <ModuleState state={state} actions={actions}>
        <DemoStrip>{t('analytics.usageDemoStrip')}</DemoStrip>
        <RangeBar />

        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Network size={18} /></div><div><span>{t('analytics.totalRequestsDemo')}</span><strong>{usage.totalRequests}</strong><small>{t('analytics.samplePeriod')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><Zap size={18} /></div><div><span>{t('analytics.tokenConsumptionDemo')}</span><strong>{usage.tokens}</strong><small>{t('analytics.samplePeriod')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><Database size={18} /></div><div><span>{t('analytics.cacheHitRateDemo')}</span><strong>{usage.cacheHitRate}</strong><small>{t('analytics.notMeasuredLive')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon purple"><TrendingUp size={18} /></div><div><span>{t('analytics.estCostDemo')}</span><strong>{usage.cost}</strong><small>{t('analytics.savingsNotVerifiable')}</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('analytics.trendsTitle')}</h3><p>{t('analytics.trendsDesc')}</p></div>
            <span className="mode-pill demo">{t('common.demoChart')}</span>
          </div>
          <div className="chart-pair">
            <div className="chart-block"><MiniChart label={t('analytics.dailyRequestsLabel')} /><span>{t('analytics.dailyRequestsCaption')}</span></div>
            <div className="chart-block"><BarChart label={t('analytics.monthlyTokensLabel')} /><span>{t('analytics.monthlyTokensCaption')}</span></div>
          </div>
        </div>

        <div className="compare-grid">
          <div className="compare-column">
            <div className="compare-head"><strong>{t('analytics.usageByOrg')}</strong><span className="mode-pill demo">{t('common.demo')}</span></div>
            <DataTable
              columns={[t('analytics.colOrganization'), t('analytics.colRequests'), t('analytics.colShare')]}
              rows={usage.byOrg.map((org) => ({
                key: org.name,
                cells: [<strong key="n">{org.name}</strong>, org.requests, <div key="s" className="score-track"><div className="score-fill good" style={{ width: `${org.share}%` }} /></div>],
              }))}
            />
          </div>
          <div className="compare-column">
            <div className="compare-head"><strong>{t('analytics.usageByModel')}</strong><span className="mode-pill demo">{t('common.demo')}</span></div>
            <div className="unavailable-note"><Info size={14} /> {t('analytics.modelUnavailableNote')}</div>
            <StatePanel state="empty" title={t('analytics.noModelTitle')} message={t('analytics.noModelMsg')} />
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('analytics.usageHistoryTitle')}</h3><p>{t('analytics.usageHistoryDesc')}</p></div>
          </div>
          <FilterBar value={filter} onChange={setFilter} placeholder={t('analytics.searchUsage')} />
          <DataTable
            columns={[t('analytics.colDay'), t('analytics.colRequests'), t('analytics.colTokens'), t('analytics.colEstCost'), t('analytics.colCacheHits')]}
            rows={history.map((row) => ({
              key: row.day,
              cells: [<strong key="d">{row.day}</strong>, row.requests, row.tokens, row.cost, row.cacheHits],
            }))}
          />
        </div>

        <PendingNotice>{t('analytics.usagePending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function PerformancePage({ state, actions }: PageContext) {
  const { t } = useI18n();
  const serviceNames = [
    t('health.svc.fastapi'),
    t('health.svc.postgres'),
    t('health.svc.qdrant'),
    t('health.svc.redis'),
    t('health.svc.langgraph'),
  ];
  return (
    <Panel className="page-panel">
      <PageHeader icon={Gauge} eyebrow={t('section.analytics').toUpperCase()} title={t('nav.performance')} description={t('perf.desc')} />
      <ModuleState state={state} actions={actions}>
        <DemoStrip>{t('perf.demoStrip')}</DemoStrip>

        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Timer size={18} /></div><div><span>{t('perf.responseTime')}</span><strong>—</strong><small>{t('common.notMeasured')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon purple"><Cpu size={18} /></div><div><span>{t('perf.throughput')}</span><strong>—</strong><small>{t('common.notMeasured')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><AlertCircle size={18} /></div><div><span>{t('perf.errorRate')}</span><strong>—</strong><small>{t('common.notMeasured')}</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('perf.percentilesTitle')}</h3><p>{t('perf.percentilesDesc')}</p></div>
            <span className="mode-pill demo">{t('perf.awaitingData')}</span>
          </div>
          <div className="unavailable-note"><Info size={14} /> {t('perf.percentilesNote')}</div>
          <UnavailableGrid items={[
            { label: t('perf.avgLatency'), reason: t('perf.requiresTiming') },
            { label: t('perf.p95Latency'), reason: t('perf.requiresTiming') },
            { label: t('perf.reqThroughput'), reason: t('perf.requiresCounters') },
            { label: t('perf.failedReqs'), reason: t('perf.requiresErrors') },
          ]} />
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('perf.healthIndicatorsTitle')}</h3><p>{t('perf.healthIndicatorsDesc')}</p></div>
          </div>
          <div className="health-grid">
            {serviceNames.map((service) => (
              <div className="health-row" key={service}>
                <div className="cache-icon"><Server size={16} /></div>
                <div><strong>{service}</strong><span>{t('perf.requiresHealth')}</span></div>
                <strong className="cache-value">{t('common.unknown')}</strong>
              </div>
            ))}
          </div>
        </div>

        <PendingNotice>{t('perf.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function ReportsPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [category, setCategory] = useState('All');
  const [filter, setFilter] = useState('');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const reports = demoAnalyticsData.reports;
  const categories = [...new Set(reports.map((report) => report.category))];
  const filtered = reports
    .filter((report) => (category === 'All' ? true : report.category === category))
    .filter((report) => `${report.name} ${report.category}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader
        icon={FileText}
        eyebrow={t('section.analytics').toUpperCase()}
        title={t('reports.title')}
        description={t('reports.desc')}
        action={t('reports.generateAction')}
        onAction={() => notify(t('reports.generateToast'))}
      />
      <ModuleState state={state} actions={actions}>
        <DemoStrip>{t('reports.demoStrip')}</DemoStrip>
        <RangeBar notice={t('reports.rangeNotice')} />

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('reports.categoriesTitle')}</h3><p>{t('reports.categoriesDesc')}</p></div>
          </div>
          <div className="category-grid">
            <div className="category-card"><Globe size={16} /><strong>{t('reports.catUsage')}</strong><span>{t('reports.catUsageDesc')}</span></div>
            <div className="category-card"><Search size={16} /><strong>{t('reports.catRag')}</strong><span>{t('reports.catRagDesc')}</span></div>
            <div className="category-card"><FlaskConical size={16} /><strong>{t('reports.catEval')}</strong><span>{t('reports.catEvalDesc')}</span></div>
            <div className="category-card"><Database size={16} /><strong>{t('reports.catOrg')}</strong><span>{t('reports.catOrgDesc')}</span></div>
          </div>
        </div>

        <FilterBar value={filter} onChange={setFilter} placeholder={t('reports.searchPlaceholder')}>
          <select className="status-filter" value={category} onChange={(event) => setCategory(event.target.value)} aria-label={t('reports.filterLabel')}>
            <option value="All">{t('common.all')}</option>
            {categories.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </FilterBar>
        <DataTable
          columns={[t('reports.colReport'), t('reports.colCategory'), t('reports.colPeriod'), t('reports.colStatus'), t('reports.colActions')]}
          rows={filtered.map((report) => ({
            key: report.id,
            cells: [
              <div className="table-document" key="n"><div className="file-icon"><FileText size={15} /></div><div><strong>{report.name}</strong><span>{report.id}</span></div></div>,
              report.category,
              report.period,
              <span key="s" className="not-instrumented">{report.status}</span>,
              <div key="a" className="table-actions">
                <button className="text-link" onClick={() => setPreviewId(previewId === report.id ? null : report.id)}>{previewId === report.id ? t('common.hidePreview') : t('common.preview')}</button>
                <button className="text-link" onClick={() => notify(t('reports.exportUnavailable', { name: report.name }))}>{t('common.export')}</button>
              </div>,
            ],
          }))}
        />
        {previewId && (() => {
          const report = filtered.find((item) => item.id === previewId);
          if (!report) return null;
          return (
            <div className="report-preview">
              <div className="execution-detail-head"><strong>{report.name}</strong><span className="not-instrumented">{t('reports.previewBadge')}</span></div>
              <span>{report.description}</span>
              <div className="report-preview-body">
                <div><span>{t('reports.sections')}</span><strong>{report.sections.join(' · ')}</strong></div>
                <div><span>{t('reports.dataBasis')}</span><strong>{t('reports.dataBasisValue')}</strong></div>
              </div>
            </div>
          );
        })()}

        <PendingNotice>{t('reports.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function RetrievalAnalyticsPage({ state, actions, ragLive }: PageContext) {
  const { t } = useI18n();
  const [compareA, setCompareA] = useState<string | null>(null);
  const [compareB, setCompareB] = useState<string | null>(null);
  const retrieval = demoAnalyticsData.retrieval;
  return (
    <Panel className="page-panel">
      <PageHeader icon={TrendingUp} eyebrow={t('section.intelligence').toUpperCase()} title={t('nav.retrievalAnalytics')} description={t('retrieval.desc')} />
      <ModuleState state={state} actions={actions}>
        <DemoStrip>{t('retrieval.demoStrip')}</DemoStrip>
        <RangeBar />

        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Search size={18} /></div><div><span>{t('retrieval.requestsDemo')}</span><strong>{retrieval.requests}</strong><small>{t('analytics.samplePeriod')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><CheckCircle2 size={18} /></div><div><span>{t('retrieval.avgRelevanceDemo')}</span><strong>{retrieval.avgRelevance}</strong><small>{t('analytics.notMeasuredLive')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><Clock3 size={18} /></div><div><span>{t('retrieval.latencyDemo')}</span><strong>{retrieval.latency}</strong><small>{t('analytics.notMeasuredLive')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon purple"><Layers size={18} /></div><div><span>{t('retrieval.chunksIndexed')}</span><strong>{t('common.unknown')}</strong><small>{t('retrieval.backendDoesNotReport')}</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('retrieval.distTitle')}</h3><p>{t('retrieval.distDesc')}</p></div>
            <span className="mode-pill demo">{t('common.demoChart')}</span>
          </div>
          <div className="retrieval-charts">
            <div className="chart-block">
              <Donut segments={[{ value: 54, color: 'var(--chart-1)' }, { value: 27, color: 'var(--chart-2)' }, { value: 12, color: 'var(--chart-3)' }, { value: 7, color: 'var(--chart-track)' }]} centerLabel={t('common.demo')} centerSub={t('retrieval.sourcesCenter')} />
              <div className="retrieval-legend">
                <div><i className="dot blue-dot" />{t('retrieval.legendRunbooks')} <strong>54%</strong></div>
                <div><i className="dot green-dot" />{t('retrieval.legendStandards')} <strong>27%</strong></div>
                <div><i className="dot orange-dot" />{t('retrieval.legendPolicies')} <strong>12%</strong></div>
                <div><i className="dot sky-dot" />{t('retrieval.legendOther')} <strong>7%</strong></div>
              </div>
            </div>
            <div className="chart-block"><BarChart label={t('retrieval.barLabel')} values={[30, 48, 62, 74, 68, 55, 40, 26]} /><span>{t('retrieval.barCaption')}</span></div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('retrieval.trendsTitle')}</h3><p>{t('retrieval.trendsDesc')}</p></div>
            <MiniChart label={t('retrieval.trendsLabel')} />
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('retrieval.compareTitle')}</h3><p>{t('retrieval.compareDesc')}</p></div>
          </div>
          <div className="compare-grid">
            <div className="compare-column">
              <div className="compare-head"><strong>{t('retrieval.configA')}</strong>
                <select value={compareA ?? ''} onChange={(event) => setCompareA(event.target.value)} aria-label={t('retrieval.chooseA')}>
                  <option value="">{t('retrieval.chooseOption')}</option>
                  {retrieval.configs.map((config) => <option key={config.id} value={config.id}>{config.name}</option>)}
                </select>
              </div>
              {compareA ? (() => { const config = retrieval.configs.find((item) => item.id === compareA)!; return (
                <>
                  <div className="score-row"><span>{t('retrieval.sampleRelevance')}</span><div className="score-track"><div className="score-fill good" style={{ width: `${config.relevance}%` }} /></div><strong>{config.relevance}%</strong></div>
                  <div className="score-row"><span>{t('retrieval.sampleLatency')}</span><div className="score-track"><div className="score-fill fair" style={{ width: `${config.latencyScore}%` }} /></div><strong>{config.latency}</strong></div>
                </>
              ); })() : <div className="compare-placeholder"><span>{t('retrieval.selectPrompt')}</span></div>}
            </div>
            <div className="compare-column">
              <div className="compare-head"><strong>{t('retrieval.configB')}</strong>
                <select value={compareB ?? ''} onChange={(event) => setCompareB(event.target.value)} aria-label={t('retrieval.chooseB')}>
                  <option value="">{t('retrieval.chooseOption')}</option>
                  {retrieval.configs.map((config) => <option key={config.id} value={config.id}>{config.name}</option>)}
                </select>
              </div>
              {compareB ? (() => { const config = retrieval.configs.find((item) => item.id === compareB)!; return (
                <>
                  <div className="score-row"><span>{t('retrieval.sampleRelevance')}</span><div className="score-track"><div className="score-fill good" style={{ width: `${config.relevance}%` }} /></div><strong>{config.relevance}%</strong></div>
                  <div className="score-row"><span>{t('retrieval.sampleLatency')}</span><div className="score-track"><div className="score-fill fair" style={{ width: `${config.latencyScore}%` }} /></div><strong>{config.latency}</strong></div>
                </>
              ); })() : <div className="compare-placeholder"><span>{t('retrieval.selectPrompt')}</span></div>}
            </div>
          </div>
          <span className="table-footnote">{t('retrieval.footnote')}</span>
        </div>

        <PendingNotice>{t('retrieval.pending', { detail: ragLive ? t('retrieval.pendingLive') : t('retrieval.pendingDemo') })}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}
