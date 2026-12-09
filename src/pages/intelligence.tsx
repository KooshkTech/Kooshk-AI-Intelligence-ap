import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Clock3,
  Database,
  FileText,
  FlaskConical,
  Gauge,
  History,
  Info,
  Layers,
  ListChecks,
  Network,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Panel } from '@/components/panel';
import { ModuleState } from '@/components/module-state';
import { DataTable, FilterBar, PageHeader, PendingNotice, StatusTag } from '@/components/ui';
import { demoEvalDatasets, demoEvalRuns, demoWorkflowExecutions, demoWorkflowSteps } from '@/data/demo';
import { useI18n } from '@/i18n/config';
import type { EvalRunData, WorkflowExecutionData } from '@/types';
import type { PageContext } from '@/pages/registry';

const STEP_TRANSLATION_KEYS: Record<string, { label: string; detail: string }> = {
  'Route intent': { label: 'workflow.step.routeLabel', detail: 'workflow.step.routeDetail' },
  'Retrieve RAG': { label: 'workflow.step.retrieveLabel', detail: 'workflow.step.retrieveDetail' },
  'Generate answer': { label: 'workflow.step.generateLabel', detail: 'workflow.step.generateDetail' },
  'Finalize': { label: 'workflow.step.finalizeLabel', detail: 'workflow.step.finalizeDetail' },
};

function ModeBadge({ live }: { live: boolean }) {
  const { t } = useI18n();
  return <span className={`mode-pill ${live ? 'live' : 'demo'}`}>{live ? t('overview.liveConnected') : t('common.demoSampleData')}</span>;
}

function PipelineNode({ label, sub, state }: { label: string; sub: string; state: 'complete' | 'active' | 'config' }) {
  return (
    <div className={`pipeline-node pipeline-${state}`}>
      <div className="pipeline-dot">{state === 'complete' ? <Check size={12} /> : state === 'active' ? <Sparkles size={12} /> : <Info size={12} />}</div>
      <strong>{label}</strong>
      <span>{sub}</span>
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number | null }) {
  const percent = value === null ? 0 : Math.round(value * 100);
  return (
    <div className="score-row">
      <span>{label}</span>
      <div className="score-track"><div className={`score-fill ${value === null ? 'empty' : percent >= 85 ? 'good' : percent >= 70 ? 'fair' : 'poor'}`} style={{ width: `${percent}%` }} /></div>
      <strong>{value === null ? '—' : `${percent}%`}</strong>
    </div>
  );
}

function runStatusTag(status: EvalRunData['status']) {
  return <StatusTag status={status === 'Complete' ? 'Complete' : status === 'Running' ? 'Pending' : 'Needs review'} />;
}

function ExecutionStatusTag({ status }: { status: WorkflowExecutionData['status'] }) {
  const { t } = useI18n();
  const tone = status === 'Complete' ? 'success' : status === 'Failed' ? 'error' : status === 'Retrying' ? 'warning' : 'info';
  const labelKey = status === 'Complete' ? 'status.complete' : status === 'Failed' ? 'status.failed' : status === 'Retrying' ? 'status.retrying' : 'status.running';
  return <span className={`status-tag ${tone}`}>{t(labelKey)}</span>;
}

export function RAGDiagnosticsPage({ state, actions, ragLive, openPage }: PageContext) {
  const { t } = useI18n();
  const [inspecting, setInspecting] = useState(false);
  return (
    <Panel className="page-panel">
      <PageHeader icon={Gauge} eyebrow={t('section.intelligence').toUpperCase()} title={t('nav.ragDiagnostics')} description={t('rag.desc')} />
      <ModuleState state={state} actions={actions}>
        <div className="pipeline-strip">
          <div className="pipeline-head">
            <div><h3>{t('rag.pipelineTitle')}</h3><p>{ragLive ? t('rag.pipelineLive') : t('rag.pipelineDemo')}</p></div>
            <ModeBadge live={ragLive} />
          </div>
          <div className="pipeline-flow">
            <PipelineNode label={t('rag.nodeRoute')} sub={t('rag.nodeRouteSub')} state="complete" />
            <PipelineNode label={t('rag.nodeEmbed')} sub={ragLive ? t('rag.nodeEmbedLive') : t('rag.nodeEmbedDemo')} state="config" />
            <PipelineNode label={t('rag.nodeHybrid')} sub="search_mode: hybrid" state="config" />
            <PipelineNode label={t('rag.nodeRetrieve')} sub="top_k: 5" state="complete" />
            <PipelineNode label={t('rag.nodeRerank')} sub="enable_rerank: true" state="config" />
            <PipelineNode label={t('rag.nodeCrag')} sub="enable_crag: true" state="config" />
            <PipelineNode label={t('rag.nodeGenerate')} sub={t('rag.nodeGenerateSub')} state="active" />
          </div>
          <span className="table-footnote">{t('rag.pipelineFootnote')}</span>
        </div>

        <div className="diagnostic-grid">
          <div className="diagnostic-card blue">
            <div className="diagnostic-card-top"><span>{t('rag.cardQuality')}</span><Info size={14} /></div>
            <strong>{t('common.notExposed')}</strong>
            <small>{t('rag.cardQualityDesc')}</small>
          </div>
          <div className="diagnostic-card green">
            <div className="diagnostic-card-top"><span>{t('rag.cardChunks')}</span><Layers size={14} /></div>
            <strong>{t('common.notExposed')}</strong>
            <small>{t('rag.cardChunksDesc')}</small>
          </div>
          <div className="diagnostic-card purple">
            <div className="diagnostic-card-top"><span>{t('rag.cardConfig')}</span><ListChecks size={14} /></div>
            <strong>{t('rag.cardConfigValue')}</strong>
            <small>{t('rag.cardConfigDesc')}</small>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('rag.inspectTitle')}</h3><p>{t('rag.inspectDesc')}</p></div>
            <div className="technical-actions">
              <button className="secondary-button" onClick={() => setInspecting(!inspecting)}><PlayCircle size={14} /> {inspecting ? t('rag.hideHow') : t('rag.howToInspect')}</button>
              <button className="secondary-button" onClick={() => openPage('search-retrieval')}>{t('rag.openConsole')} <ArrowRight size={14} /></button>
            </div>
          </div>
          {inspecting && (
            <div className="inspection-steps">
              <div><CheckCircle2 size={15} /> {t('rag.inspectStep1')}</div>
              <div><CheckCircle2 size={15} /> {t('rag.inspectStep2')}</div>
              <div><AlertCircle size={15} /> {t('rag.inspectStep3')}</div>
            </div>
          )}
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('rag.attributionTitle')}</h3><p>{t('rag.attributionDesc')}</p></div>
          </div>
          <div className="inspection-steps">
            <div><ShieldCheck size={15} /> {t('rag.attrStep1')}</div>
            <div><FileText size={15} /> {t('rag.attrStep2')}</div>
            <div><Info size={15} /> {t('rag.attrStep3')}</div>
          </div>
        </div>

        <PendingNotice>{t('rag.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function WorkflowMonitorPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoWorkflowExecutions
    .filter((execution) => `${execution.name} ${execution.trigger} ${execution.status}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Network} eyebrow={t('section.intelligence').toUpperCase()} title={t('nav.workflowMonitor')} description={t('workflow.desc')} />
      <ModuleState state={state} actions={actions}>
        <div className="activity-timeline">
          {demoWorkflowSteps.map((step, index) => {
            const keys = STEP_TRANSLATION_KEYS[step.label];
            const label = keys ? t(keys.label) : step.label;
            const detail = keys ? t(keys.detail) : step.detail;
            return (
              <div className="timeline-row" key={step.label}>
                <div className={`timeline-node ${index === demoWorkflowSteps.length - 1 ? 'current' : ''}`}>{index === demoWorkflowSteps.length - 1 ? <Bot size={15} /> : <Check size={15} />}</div>
                <div className="timeline-copy">
                  <div><strong>{label}</strong><StatusTag status={step.status} /></div>
                  <p>{detail}</p>
                </div>
                <span className="timeline-duration">{step.duration}</span>
              </div>
            );
          })}
        </div>
        <span className="table-footnote">{t('workflow.stageFootnote')}</span>

        <FilterBar value={filter} onChange={setFilter} placeholder={t('workflow.searchPlaceholder')} />
        <DataTable
          columns={[t('workflow.colExecution'), t('workflow.colTrigger'), t('workflow.colStatus'), t('workflow.colDuration'), t('workflow.colStarted'), t('workflow.colDetails')]}
          rows={filtered.map((execution) => ({
            key: execution.id,
            cells: [
              <div className="table-document" key="n"><div className="file-icon"><Network size={15} /></div><div><strong>{execution.name}</strong><span>{execution.id}</span></div></div>,
              execution.trigger,
              <ExecutionStatusTag key="s" status={execution.status} />,
              execution.duration,
              execution.started,
              <button key="d" className="text-link" onClick={() => setOpenId(openId === execution.id ? null : execution.id)}>{openId === execution.id ? t('common.hide') : t('common.details')}</button>,
            ],
          }))}
        />
        {openId && (() => {
          const execution = filtered.find((item) => item.id === openId);
          if (!execution) return null;
          const failed = execution.status === 'Failed' || execution.status === 'Retrying';
          return (
            <div className="execution-detail">
              <div className="execution-detail-head">
                <strong>{execution.name}</strong>
                <ExecutionStatusTag status={execution.status} />
              </div>
              {failed ? (
                <div className="execution-failure">
                  <XCircle size={15} />
                  <div><strong>{execution.status === 'Retrying' ? t('workflow.retryingSample') : t('workflow.failedSample')}</strong><span>{t('workflow.failureBody')}</span></div>
                  <span className="retry-pill"><RotateCcw size={12} /> {t('workflow.retryUnavailable')}</span>
                </div>
              ) : (
                <div className="execution-stages">
                  {demoWorkflowSteps.map((step, index) => {
                    const keys = STEP_TRANSLATION_KEYS[step.label];
                    const label = keys ? t(keys.label) : step.label;
                    return (
                      <div className="execution-stage" key={step.label}>
                        <Clock3 size={13} />
                        <strong>{label}</strong>
                        <span>{step.status === 'Complete' ? t('status.complete') : step.status === 'Active' ? t('status.active') : t('status.pending')} · {step.duration}</span>
                        {index === demoWorkflowSteps.length - 1 && execution.status === 'Running' ? <span className="retry-pill"><RotateCcw size={11} /> {t('workflow.wouldAnimate')}</span> : null}
                      </div>
                    );
                  })}
                </div>
              )}
              <span className="table-footnote">{t('workflow.executionFootnote', { id: execution.id })}</span>
            </div>
          );
        })()}

        <PendingNotice>{t('workflow.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function AIEvaluationPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [datasetFilter, setDatasetFilter] = useState('All');
  const [selectedRun, setSelectedRun] = useState<string | null>(null);
  const [compareRun, setCompareRun] = useState<string | null>(null);

  const completed = demoEvalRuns.filter((run) => run.status === 'Complete');
  const filteredRuns = demoEvalRuns
    .filter((run) => (datasetFilter === 'All' ? true : run.dataset === datasetFilter))
    .filter((run) => `${run.id} ${run.dataset} ${run.status}`.toLowerCase().includes(filter.toLowerCase()));
  const baseRun = completed.find((run) => run.id === selectedRun) ?? completed[0] ?? null;
  const comparisonRun = completed.find((run) => run.id === compareRun && run.id !== baseRun?.id) ?? null;

  return (
    <Panel className="page-panel">
      <PageHeader
        icon={FlaskConical}
        eyebrow={t('section.intelligence').toUpperCase()}
        title={t('nav.aiEvaluation')}
        description={t('eval.desc')}
        action={t('eval.newAction')}
        onAction={() => notify(t('eval.newToast'))}
      />
      <div className="eval-banner">
        <AlertCircle size={16} />
        <span>{t('eval.bannerPrefix')}<strong>{t('eval.bannerStrong')}</strong>{t('eval.bannerSuffix')}</span>
      </div>
      <ModuleState state={state} actions={actions}>
        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Database size={18} /></div><div><span>{t('eval.datasetsDemo')}</span><strong>{demoEvalDatasets.length}</strong><small>{t('eval.testCasesTotal', { count: demoEvalDatasets.reduce((sum, dataset) => sum + dataset.cases, 0) })}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><FlaskConical size={18} /></div><div><span>{t('eval.completedRunsDemo')}</span><strong>{completed.length}</strong><small>{t('eval.sampleScoringRuns')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><History size={18} /></div><div><span>{t('eval.historyRetention')}</span><strong>{t('eval.local')}</strong><small>{t('eval.historyRetentionNote')}</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('eval.datasetsTitle')}</h3><p>{t('eval.datasetsDesc')}</p></div>
            <ModeBadge live={false} />
          </div>
          <DataTable
            columns={[t('eval.colDataset'), t('eval.colFocus'), t('eval.colTestCases'), t('eval.colUpdated')]}
            rows={demoEvalDatasets.map((dataset) => ({
              key: dataset.id,
              cells: [
                <div className="table-document" key="n"><div className="file-icon"><FileText size={15} /></div><div><strong>{dataset.name}</strong><span>{dataset.id}</span></div></div>,
                dataset.focus,
                String(dataset.cases),
                dataset.updated,
              ],
            }))}
          />
          <span className="table-footnote">{t('eval.datasetsFootnote')}</span>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('eval.runsTitle')}</h3><p>{t('eval.runsDesc')}</p></div>
          </div>
          <FilterBar value={filter} onChange={setFilter} placeholder={t('eval.searchRuns')}>
            <select className="status-filter" value={datasetFilter} onChange={(event) => setDatasetFilter(event.target.value)} aria-label={t('eval.filterDataset')}>
              <option value="All">{t('common.all')}</option>
              {demoEvalDatasets.map((dataset) => <option key={dataset.id} value={dataset.name}>{dataset.name}</option>)}
            </select>
          </FilterBar>
          <DataTable
            columns={[t('eval.colRun'), t('eval.colDataset'), t('eval.colStatus'), t('eval.colAnswerQuality'), t('eval.colRetrievalRelevance'), t('eval.colCitationAccuracy'), t('eval.colDate'), t('eval.colCompare')]}
            rows={filteredRuns.map((run) => ({
              key: run.id,
              cells: [
                <strong key="n">{run.id}</strong>,
                run.dataset,
                runStatusTag(run.status),
                run.answerQuality === null ? '—' : `${Math.round(run.answerQuality * 100)}%`,
                run.retrievalRelevance === null ? '—' : `${Math.round(run.retrievalRelevance * 100)}%`,
                run.citationAccuracy === null ? '—' : `${Math.round(run.citationAccuracy * 100)}%`,
                run.date,
                run.status === 'Complete'
                  ? <button key="c" className="text-link" onClick={() => { setSelectedRun(run.id); setCompareRun(null); }}>{selectedRun === run.id ? t('eval.selected') : t('eval.select')}</button>
                  : <span key="c" className="not-instrumented">{t('eval.noScores')}</span>,
              ],
            }))}
          />
        </div>

        {baseRun ? (
          <div className="technical-panel">
            <div className="technical-header">
              <div><h3>{t('eval.resultsTitle')}</h3><p>{comparisonRun ? t('eval.comparingDesc', { a: baseRun.id, b: comparisonRun.id }) : t('eval.detailedDesc', { a: baseRun.id })}</p></div>
              {comparisonRun && <button className="text-link" onClick={() => setCompareRun(null)}>{t('eval.clearComparison')}</button>}
            </div>
            <div className="compare-grid">
              <div className="compare-column">
                <div className="compare-head"><strong>{baseRun.id}</strong><span>{baseRun.date}</span></div>
                <ScoreBar label={t('eval.colAnswerQuality')} value={baseRun.answerQuality} />
                <ScoreBar label={t('eval.colRetrievalRelevance')} value={baseRun.retrievalRelevance} />
                <ScoreBar label={t('eval.colCitationAccuracy')} value={baseRun.citationAccuracy} />
              </div>
              <div className="compare-column">
                <div className="compare-head">
                  <strong>{comparisonRun ? comparisonRun.id : t('eval.noComparison')}</strong>
                  {comparisonRun && <select className="status-filter" value={comparisonRun.id} onChange={(event) => setCompareRun(event.target.value)} aria-label={t('eval.chooseComparison')}>
                    {completed.filter((run) => run.id !== baseRun.id).map((run) => <option key={run.id} value={run.id}>{run.id}</option>)}
                  </select>}
                </div>
                {comparisonRun ? (
                  <>
                    <ScoreBar label={t('eval.colAnswerQuality')} value={comparisonRun.answerQuality} />
                    <ScoreBar label={t('eval.colRetrievalRelevance')} value={comparisonRun.retrievalRelevance} />
                    <ScoreBar label={t('eval.colCitationAccuracy')} value={comparisonRun.citationAccuracy} />
                  </>
                ) : (
                  <div className="compare-placeholder">
                    <button className="secondary-button" onClick={() => setCompareRun(completed.find((run) => run.id !== baseRun.id)?.id ?? null)}>{t('eval.compareWithAnother')}</button>
                  </div>
                )}
              </div>
            </div>
            <span className="table-footnote">{t('eval.resultsFootnote')}</span>
          </div>
        ) : null}

      <PendingNotice>{t('eval.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}
