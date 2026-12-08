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
import type { EvalRunData, WorkflowExecutionData } from '@/types';
import type { PageContext } from '@/pages/registry';

function ModeBadge({ live }: { live: boolean }) {
  return <span className={`mode-pill ${live ? 'live' : 'demo'}`}>{live ? 'Live · /query connected' : 'Demo · sample data'}</span>;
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
  const tone = status === 'Complete' ? 'success' : status === 'Failed' ? 'error' : status === 'Retrying' ? 'warning' : 'info';
  return <span className={`status-tag ${tone}`}>{status}</span>;
}

export function RAGDiagnosticsPage({ state, actions, ragLive, openPage }: PageContext) {
  const [inspecting, setInspecting] = useState(false);
  return (
    <Panel className="page-panel">
      <PageHeader icon={Gauge} eyebrow="INTELLIGENCE" title="RAG Diagnostics" description="Inspect how retrieval is configured, what the pipeline looks like, and which measurements the backend actually exposes." />
      <ModuleState state={state} actions={actions}>
        <div className="pipeline-strip">
          <div className="pipeline-head">
            <div><h3>Retrieval pipeline</h3><p>{ragLive ? 'The stages below reflect the settings this frontend sends with every live query.' : 'Illustrative pipeline. Live queries are not connected, so stages show requested settings only.'}</p></div>
            <ModeBadge live={ragLive} />
          </div>
          <div className="pipeline-flow">
            <PipelineNode label="Route intent" sub="Classify request" state="complete" />
            <PipelineNode label="Embed query" sub={ragLive ? 'Sent with query' : 'Sample only'} state={ragLive ? 'config' : 'config'} />
            <PipelineNode label="Hybrid search" sub="search_mode: hybrid" state="config" />
            <PipelineNode label="Retrieve chunks" sub="top_k: 5" state="complete" />
            <PipelineNode label="Rerank" sub="enable_rerank: true" state="config" />
            <PipelineNode label="CRAG check" sub="enable_crag: true" state="config" />
            <PipelineNode label="Generate answer" sub="Grounded on sources" state="active" />
          </div>
          <span className="table-footnote">Stage timing and per-stage decisions (HyDE is disabled by request; CRAG routing decisions) are not returned by the backend, so no per-stage timings are shown.</span>
        </div>

        <div className="diagnostic-grid">
          <div className="diagnostic-card blue">
            <div className="diagnostic-card-top"><span>Search quality indicators</span><Info size={14} /></div>
            <strong>Not exposed</strong>
            <small>Relevance scores, latency, and cache hit rates require a verified telemetry contract. Nothing here is estimated.</small>
          </div>
          <div className="diagnostic-card green">
            <div className="diagnostic-card-top"><span>Chunk &amp; embedding info</span><Layers size={14} /></div>
            <strong>Not exposed</strong>
            <small>Chunk sizes, overlap, and the embedding model are backend configuration. They will appear here once an endpoint describes them.</small>
          </div>
          <div className="diagnostic-card purple">
            <div className="diagnostic-card-top"><span>Retrieval configuration</span><ListChecks size={14} /></div>
            <strong>Requested defaults</strong>
            <small>Every query requests top_k 5, hybrid search, rerank on, CRAG on, HyDE off, self-reflective on. The backend may override these.</small>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Retrieval result inspection</h3><p>Run a real query and inspect exactly what the backend returns — citations, source documents, and confidence as returned. No scores are invented.</p></div>
            <div className="technical-actions">
              <button className="secondary-button" onClick={() => setInspecting(!inspecting)}><PlayCircle size={14} /> {inspecting ? 'Hide how' : 'How to inspect'}</button>
              <button className="secondary-button" onClick={() => openPage('search-retrieval')}>Open test console <ArrowRight size={14} /></button>
            </div>
          </div>
          {inspecting && (
            <div className="inspection-steps">
              <div><CheckCircle2 size={15} /> Run a question in the Search &amp; Retrieval console (uses the same live /query endpoint as the Copilot).</div>
              <div><CheckCircle2 size={15} /> Each answer lists its sources. "Source previews" expands the retrieved text exactly as the backend returned it.</div>
              <div><AlertCircle size={15} /> Per-chunk relevance scores and ranking traces are not part of the verified response, so they are never displayed.</div>
            </div>
          )}
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Source attribution</h3><p>How citations behave in this frontend.</p></div>
          </div>
          <div className="inspection-steps">
            <div><ShieldCheck size={15} /> Citations are rendered only from the backend response — the frontend never fabricates sources.</div>
            <div><FileText size={15} /> If a response arrives without sources, no citation block is shown rather than a placeholder.</div>
            <div><Info size={15} /> Source attribution quality scoring is an evaluation task — see the AI Evaluation page.</div>
          </div>
        </div>

        <PendingNotice>Retrieval telemetry (scores, latency, cache behaviour) and pipeline event streams are backend capabilities that are not connected yet. All quantitative panels above stay empty instead of showing estimates.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function WorkflowMonitorPage({ state, actions }: PageContext) {
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoWorkflowExecutions
    .filter((execution) => `${execution.name} ${execution.trigger} ${execution.status}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Network} eyebrow="INTELLIGENCE" title="AI Workflow Monitor" description="Follow AI workflow executions stage by stage, with failures and retries shown honestly." />
      <ModuleState state={state} actions={actions}>
        <div className="activity-timeline">
          {demoWorkflowSteps.map((step, index) => (
            <div className="timeline-row" key={step.label}>
              <div className={`timeline-node ${index === demoWorkflowSteps.length - 1 ? 'current' : ''}`}>{index === demoWorkflowSteps.length - 1 ? <Bot size={15} /> : <Check size={15} />}</div>
              <div className="timeline-copy">
                <div><strong>{step.label}</strong><span className={`status-tag ${step.status === 'Active' ? 'info' : 'success'}`}>{step.status}</span></div>
                <p>{step.detail}</p>
              </div>
              <span className="timeline-duration">{step.duration}</span>
            </div>
          ))}
        </div>
        <span className="table-footnote">Stage view above is the demo pipeline shape with sample timings.</span>

        <FilterBar value={filter} onChange={setFilter} placeholder="Search executions" />
        <DataTable
          columns={['Execution', 'Trigger', 'Status', 'Duration', 'Started', 'Details']}
          rows={filtered.map((execution) => ({
            key: execution.id,
            cells: [
              <div className="table-document" key="n"><div className="file-icon"><Network size={15} /></div><div><strong>{execution.name}</strong><span>{execution.id}</span></div></div>,
              execution.trigger,
              <ExecutionStatusTag key="s" status={execution.status} />,
              execution.duration,
              execution.started,
              <button key="d" className="text-link" onClick={() => setOpenId(openId === execution.id ? null : execution.id)}>{openId === execution.id ? 'Hide' : 'Details'}</button>,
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
                  <div><strong>{execution.status === 'Retrying' ? 'Retry in progress (sample)' : 'Execution failed (sample)'}</strong><span>The backend does not yet stream workflow events, so the failure reason for this demo row is illustrative. Real failure reasons, retry counts, and recovery steps require a verified event contract.</span></div>
                  <span className="retry-pill"><RotateCcw size={12} /> Retry action unavailable</span>
                </div>
              ) : (
                <div className="execution-stages">
                  {demoWorkflowSteps.map((step, index) => (
                    <div className="execution-stage" key={step.label}>
                      <Clock3 size={13} />
                      <strong>{step.label}</strong>
                      <span>{step.status} · {step.duration}</span>
                      {index === demoWorkflowSteps.length - 1 && execution.status === 'Running' ? <span className="retry-pill"><RotateCcw size={11} /> would animate live</span> : null}
                    </div>
                  ))}
                </div>
              )}
              <span className="table-footnote">Demo execution {execution.id} — sample data only.</span>
            </div>
          );
        })()}

        <PendingNotice>Live execution history, real-time event streaming, failure reasons, and retry controls require a verified backend event contract. Every row above is demo data.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function AIEvaluationPage({ state, actions, notify }: PageContext) {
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
        eyebrow="INTELLIGENCE"
        title="AI Evaluation"
        description="Datasets, test cases, and evaluation runs for answer quality, retrieval relevance, and citation accuracy."
        action="New evaluation run"
        onAction={() => notify('Starting evaluation runs requires a verified backend evaluation contract — this button cannot start anything yet')}
      />
      <div className="eval-banner">
        <AlertCircle size={16} />
        <span>All datasets, runs, and scores on this page are <strong>demo samples</strong>. No evaluation backend is connected, so nothing here is a real measurement of your system.</span>
      </div>
      <ModuleState state={state} actions={actions}>
        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Database size={18} /></div><div><span>Datasets (demo)</span><strong>{demoEvalDatasets.length}</strong><small>{demoEvalDatasets.reduce((sum, dataset) => sum + dataset.cases, 0)} test cases total</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><FlaskConical size={18} /></div><div><span>Completed runs (demo)</span><strong>{completed.length}</strong><small>Sample scoring runs</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><History size={18} /></div><div><span>History retention</span><strong>Local</strong><small>Runs persist once a backend contract exists</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Evaluation datasets</h3><p>Curated question sets with expected answers and citation targets.</p></div>
            <ModeBadge live={false} />
          </div>
          <DataTable
            columns={['Dataset', 'Focus', 'Test cases', 'Updated']}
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
          <span className="table-footnote">Test cases are not editable in the frontend: dataset and case management need a verified backend contract.</span>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Evaluation runs &amp; history</h3><p>Each run scores a dataset on answer quality, retrieval relevance, and citation accuracy.</p></div>
          </div>
          <FilterBar value={filter} onChange={setFilter} placeholder="Search runs">
            <select className="status-filter" value={datasetFilter} onChange={(event) => setDatasetFilter(event.target.value)} aria-label="Filter runs by dataset">
              <option>All</option>
              {demoEvalDatasets.map((dataset) => <option key={dataset.id}>{dataset.name}</option>)}
            </select>
          </FilterBar>
          <DataTable
            columns={['Run', 'Dataset', 'Status', 'Answer quality', 'Retrieval relevance', 'Citation accuracy', 'Date', 'Compare']}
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
                  ? <button key="c" className="text-link" onClick={() => { setSelectedRun(run.id); setCompareRun(null); }}>{selectedRun === run.id ? 'Selected' : 'Select'}</button>
                  : <span key="c" className="not-instrumented">No scores</span>,
              ],
            }))}
          />
        </div>

        {baseRun ? (
          <div className="technical-panel">
            <div className="technical-header">
              <div><h3>Results &amp; comparison</h3><p>{comparisonRun ? `Comparing ${baseRun.id} against ${comparisonRun.id}.` : `Detailed scores for ${baseRun.id}. Select a second completed run to compare.`}</p></div>
              {comparisonRun && <button className="text-link" onClick={() => setCompareRun(null)}>Clear comparison</button>}
            </div>
            <div className="compare-grid">
              <div className="compare-column">
                <div className="compare-head"><strong>{baseRun.id}</strong><span>{baseRun.date}</span></div>
                <ScoreBar label="Answer quality" value={baseRun.answerQuality} />
                <ScoreBar label="Retrieval relevance" value={baseRun.retrievalRelevance} />
                <ScoreBar label="Citation accuracy" value={baseRun.citationAccuracy} />
              </div>
              <div className="compare-column">
                <div className="compare-head">
                  <strong>{comparisonRun ? comparisonRun.id : 'No comparison selected'}</strong>
                  {comparisonRun && <select className="status-filter" value={comparisonRun.id} onChange={(event) => setCompareRun(event.target.value)} aria-label="Choose comparison run">
                    {completed.filter((run) => run.id !== baseRun.id).map((run) => <option key={run.id} value={run.id}>{run.id}</option>)}
                  </select>}
                </div>
                {comparisonRun ? (
                  <>
                    <ScoreBar label="Answer quality" value={comparisonRun.answerQuality} />
                    <ScoreBar label="Retrieval relevance" value={comparisonRun.retrievalRelevance} />
                    <ScoreBar label="Citation accuracy" value={comparisonRun.citationAccuracy} />
                  </>
                ) : (
                  <div className="compare-placeholder">
                    <button className="secondary-button" onClick={() => setCompareRun(completed.find((run) => run.id !== baseRun.id)?.id ?? null)}>Compare with another run</button>
                  </div>
                )}
              </div>
            </div>
            <span className="table-footnote">Demo scores — sample data only, never real measurements of your deployment. Real scoring requires a verified evaluation backend.</span>
          </div>
        ) : null}

      <PendingNotice>Evaluation execution, dataset editing, run scheduling, and score persistence are backend capabilities that are not connected yet. The interface above demonstrates the intended workflow with clearly labeled sample data.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}
