import { useState } from 'react';
import { apiConfig } from '@/lib/api';
import { getSessionUser, getAuthToken } from '@/lib/session';
import { Activity, Cloud, Gauge, HardDrive, Info, KeyRound, LockKeyhole, Server, Settings, ShieldAlert, ShieldCheck, Sliders, Users, type LucideIcon } from 'lucide-react';
import { Panel } from '@/components/panel';
import { ModuleState } from '@/components/module-state';
import { DataTable, FilterBar, PageHeader, PendingNotice, StatePanel, StatusTag } from '@/components/ui';
import { demoSecurityEvents } from '@/data/demo';
import type { DemoState } from '@/types';
import type { PageContext } from '@/pages/registry';
import type { StateActions } from '@/components/ui';

export function SecurityCenterPage({ state, actions }: PageContext) {
  const [filter, setFilter] = useState('');
  const [eventFilter, setEventFilter] = useState('All');
  const user = getSessionUser();
  const hasToken = getAuthToken() !== null;
  const filteredEvents = demoSecurityEvents
    .filter((event) => (eventFilter === 'All' ? true : event.severity === eventFilter))
    .filter((event) => `${event.event} ${event.actor} ${event.detail}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={ShieldCheck} eyebrow="ADMINISTRATION" title="Security Center" description="What this frontend actually knows about security, presented honestly — with no invented guarantees." />
      <ModuleState state={state} actions={actions}>
        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><KeyRound size={18} /></div><div><span>Authentication</span><strong>{user ? 'Signed in' : 'Signed out'}</strong><small>{user ? `In-memory session for ${user.username}` : 'No active session in this browser tab'}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><LockKeyhole size={18} /></div><div><span>Token handling</span><strong>{hasToken ? 'Memory only' : 'None held'}</strong><small>Never in storage, URLs, or logs</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><Gauge size={18} /></div><div><span>Rate limiting</span><strong>Not exposed</strong><small>Backend status unavailable</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Session information</h3><p>Live values from this browser tab. Refreshing or closing the tab ends the session by design.</p></div>
            <span className="mode-pill live">Live · read from session</span>
          </div>
          <div className="security-session-grid">
            <div><span>Signed-in user</span><strong>{user ? user.username : '— (signed out)'}</strong></div>
            <div><span>Token present</span><strong>{hasToken ? 'Yes (in memory only)' : 'No'}</strong></div>
            <div><span>Token lifetime / refresh</span><strong>Unknown</strong><small className="session-note">The backend does not expose token expiry, so the UI cannot show time remaining.</small></div>
            <div><span>Session expiry behaviour</span><strong>401 ends session</strong><small className="session-note">Only a 401 on a protected request signs the session out; 403 never does.</small></div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Role &amp; permission model</h3><p>What the frontend assumes versus what the backend must enforce.</p></div>
          </div>
          <div className="inspection-steps">
            <div><ShieldAlert size={15} /> The frontend has no role system today: any signed-in user sees every page. Nothing in this UI authorizes anything.</div>
            <div><Users size={15} /> Every permission check must happen in the backend. Frontend visibility of a page is not authorization.</div>
            <div><Info size={15} /> When organization roles arrive on a verified contract, this panel will render the caller's actual role — never a client-side claim read from the token.</div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Security events</h3><p>Sample event feed illustrating the intended interface. No security event stream is connected.</p></div>
            <span className="mode-pill demo">Demo · sample data</span>
          </div>
          <FilterBar value={filter} onChange={setFilter} placeholder="Search events">
            <select className="status-filter" value={eventFilter} onChange={(event) => setEventFilter(event.target.value)} aria-label="Filter events by severity">
              <option>All</option><option>Info</option><option>Warning</option>
            </select>
          </FilterBar>
          <DataTable
            columns={['Event', 'Actor', 'Severity', 'Detail', 'Time']}
            rows={filteredEvents.map((event) => ({
              key: event.id,
              cells: [<strong key="e">{event.event}</strong>, event.actor, <StatusTag key="s" status={event.severity === 'Warning' ? 'Needs review' : 'Info'} />, event.detail, event.time],
            }))}
          />
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Security configuration status</h3><p>Which protections exist, and where they run.</p></div>
          </div>
          <div className="security-grid">
            <SecurityItem title="Session storage" detail="In-memory only; cleared on refresh" status="Implemented" icon={LockKeyhole} />
            <SecurityItem title="Error message hygiene" detail="Only safe text reaches the UI" status="Implemented" icon={ShieldCheck} />
            <SecurityItem title="Access monitoring" detail="No verified event feed; demo table above" status="Demo only" icon={Activity} />
            <SecurityItem title="Audit event presentation" detail="Requires backend audit contract" status="Unavailable" icon={Activity} />
            <SecurityItem title="Organization isolation" detail="Must be enforced by backend" status="Required" icon={Users} />
            <SecurityItem title="Prompt injection protection" detail="Backend status not exposed" status="Unavailable" icon={ShieldAlert} />
          </div>
        </div>

        <PendingNotice>Frontend checks are not authorization. Access monitoring, audit events, rate limiting, and tenant isolation must be enforced and reported by the backend. Events above are sample data.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function AuditLogsPage({ state, actions }: { state: DemoState; actions: StateActions }) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Activity} eyebrow="ADMINISTRATION" title="Audit Logs" description="Security-relevant events across the workspace." />
      <ModuleState state={state} actions={actions}>
        <StatePanel state="unavailable" title="Audit logs are not connected yet" message="The backend does not yet expose an audit event feed. Sample entries may appear in the Activity Log page as illustration only." actions={actions} />
      </ModuleState>
    </Panel>
  );
}

const healthServices: { name: string; detail: string; icon: LucideIcon }[] = [
  { name: 'FastAPI service', detail: 'API layer serving this frontend', icon: Server },
  { name: 'PostgreSQL', detail: 'Primary database', icon: HardDrive },
  { name: 'Qdrant', detail: 'Vector store for retrieval', icon: Gauge },
  { name: 'Redis', detail: 'Cache and queues', icon: Cloud },
  { name: 'LangGraph workers', detail: 'Workflow and document processing', icon: Activity },
];

export function SystemHealthPage({ state, actions }: { state: DemoState; actions: StateActions }) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Server} eyebrow="ADMINISTRATION" title="System Health" description="Service status for the AI pipeline and its dependencies. No health endpoint is connected, so no service status below is live." />
      <ModuleState state={state} actions={actions}>
        <div className="org-demo-strip">No health, uptime, or incident monitoring endpoint is verified. Every service status on this page reads "Unknown" on purpose — the frontend does not guess, and it never displays a simulated green check.</div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Service status</h3><p>Each dependency reports here once a verified health check exists. Until then the honest answer is Unknown.</p></div>
            <span className="mode-pill live">Live · honestly unknown</span>
          </div>
          <div className="health-grid">
            {healthServices.map((service) => (
              <div className="health-row" key={service.name}>
                <div className="cache-icon"><service.icon size={16} /></div>
                <div><strong>{service.name}</strong><span>{service.detail}</span></div>
                <strong className="cache-value">Unknown</strong>
              </div>
            ))}
          </div>
          <div className="inspection-steps" style={{ margin: '10px 18px 14px' }}>
            <div><Info size={15} /> A real check must come from the backend's own health endpoint. The frontend cannot and must not ping services directly or fake their status.</div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Connection status (this browser)</h3><p>The only signal this frontend truly has: whether an API base URL is configured locally.</p></div>
            <span className="mode-pill live">Live · read from local config</span>
          </div>
          <div className="connection-card" style={{ margin: '10px 18px 14px' }}>
            <Server size={18} />
            <div><strong>Production API</strong><span>{apiConfig.baseUrl ? 'Base URL configured — reachability is still unknown until a call succeeds' : 'No API base URL configured'}</span></div>
            <span className={`connection-status ${apiConfig.baseUrl ? 'connected' : 'not-connected'}`}>{apiConfig.baseUrl ? 'Configured' : 'Demo only'}</span>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Incident history</h3><p>Illustrative layout for a future incident feed. No incident monitoring is connected, so these rows are samples.</p></div>
            <span className="mode-pill demo">Demo · sample data</span>
          </div>
          <DataTable
            columns={['Incident', 'Started', 'Duration', 'Status']}
            rows={demoHealthIncidents.map((incident) => ({
              key: incident.id,
              cells: [<strong key="n">{incident.title}</strong>, incident.started, incident.duration, <StatusTag key="s" status={incident.status} />],
            }))}
          />
          <span className="table-footnote">Sample incidents — no monitoring feed is connected, and no real outage is being reported here.</span>
        </div>

        <PendingNotice>Uptime percentages, error rates, and live incident feeds require verified monitoring contracts. Nothing on this page invents them.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

const knownComponents: { name: string; detail: string; icon: LucideIcon }[] = [
  { name: 'FastAPI application', detail: 'Serves retrieval, workflows, and approvals', icon: Server },
  { name: 'Qdrant vector store', detail: 'Holds document embeddings for retrieval', icon: HardDrive },
  { name: 'Retrieval pipeline', detail: 'Embedding, search, and reranking steps', icon: Activity },
];

export function ModelConfigurationPage({ state, actions, notify }: { state: DemoState; actions: StateActions; notify: (message: string) => void }) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Sliders} eyebrow="ADMINISTRATION" title="Model Configuration" description="Choose and tune the models behind retrieval and generation. The catalog below is intentionally empty: no model endpoint is connected, and the frontend invents no providers or model names." />
      <ModuleState state={state} actions={actions}>
        <div className="org-demo-strip">No model catalog, provider registry, or configuration endpoint is verified. This page lists no model names because none are known — inventing providers or models would be misleading.</div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Component overview</h3><p>Infrastructure this platform is built on. Their model usage and health are not exposed to the frontend.</p></div>
            <span className="mode-pill live">Live · known components</span>
          </div>
          <div className="security-grid" style={{ margin: '10px 18px 14px' }}>
            {knownComponents.map((component) => (
              <div className="security-item" key={component.name}>
                <div className="security-item-icon"><component.icon size={18} /></div>
                <div><strong>{component.name}</strong><span>{component.detail}</span></div>
                <span className="status-tag muted">Not exposed</span>
              </div>
            ))}
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Connection status (this browser)</h3><p>The only live signal available here.</p></div>
            <span className="mode-pill live">Live · read from local config</span>
          </div>
          <div className="connection-card" style={{ margin: '10px 18px 14px' }}>
            <Server size={18} />
            <div><strong>Production API</strong><span>{apiConfig.baseUrl ? 'Base URL configured — model availability unknown until a verified endpoint responds' : 'No API base URL configured'}</span></div>
            <span className={`connection-status ${apiConfig.baseUrl ? 'connected' : 'not-connected'}`}>{apiConfig.baseUrl ? 'Configured' : 'Demo only'}</span>
          </div>
        </div>

        <StatePanel state="unavailable" title="Model catalog is not connected yet" message="Listing available models, their capabilities, context windows, and parameters requires a verified backend contract. No sample models are shown, because a fake catalog would look real." actions={actions} />

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Defaults</h3><p>What this page will control once connected: default generation model, retrieval depth, and answer parameters — validated and persisted by the backend.</p></div>
          </div>
          <div className="inspection-steps" style={{ margin: '0 18px 14px' }}>
            <div><Sliders size={15} /> Default model and sampling parameters become editable only after a verified configuration endpoint exists.</div>
            <div><Info size={15} /> Any saved change must be validated server-side; the frontend will never pretend a default was saved.</div>
          </div>
          <button className="secondary-button" style={{ margin: '0 18px 14px' }} onClick={() => notify('Model configuration requires a verified backend contract — nothing was changed')}>Save defaults</button>
        </div>

        <PendingNotice>No provider credentials are ever requested, displayed, or stored in the browser. Provider keys belong exclusively to the backend.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function SettingsPage({ state, actions, notify, deploymentMode }: { state: DemoState; actions: StateActions; notify: (message: string) => void; deploymentMode: 'cloud' | 'private' }) {
  const [preferences, setPreferences] = useState({ citations: true, compact: false, alerts: true });
  const toggle = (key: keyof typeof preferences) => setPreferences((current) => ({ ...current, [key]: !current[key] }));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Settings} eyebrow="ADMINISTRATION" title="Settings" description="Workspace preferences. These switches control local presentation only." />
      <ModuleState state={state} actions={actions}>
        <div className="settings-section">
          <div><h3>Workspace preferences</h3><p>Stored in this browser only. Nothing here changes the backend.</p></div>
          <div className="preference-list">
            <PreferenceRow label="Show source citations" detail="Keep document references visible in copilot answers" enabled={preferences.citations} onToggle={() => toggle('citations')} />
            <PreferenceRow label="Compact activity layout" detail="Reduce spacing in workflow and diagnostic views" enabled={preferences.compact} onToggle={() => toggle('compact')} />
            <PreferenceRow label="Security notifications" detail="Show frontend reminders about security events" enabled={preferences.alerts} onToggle={() => toggle('alerts')} />
          </div>
        </div>
        <div className="settings-section">
          <div><h3>Deployment</h3><p>How this Kooshk instance is running. This is display-only configuration.</p></div>
          <div className="deployment-cards">
            <div className={`deployment-card ${deploymentMode === 'cloud' ? 'selected' : ''}`}>
              <Cloud size={18} />
              <strong>Cloud SaaS</strong>
              <span>Hosted by Kooshk. Multi-tenant.</span>
            </div>
            <div className={`deployment-card ${deploymentMode === 'private' ? 'selected' : ''}`}>
              <HardDrive size={18} />
              <strong>Private / Self-hosted</strong>
              <span>Runs inside your own infrastructure.</span>
            </div>
          </div>
          <button className="secondary-button" onClick={() => notify('Deployment mode is display-only until a backend contract exists')}>Change deployment</button>
        </div>
        <div className="settings-section">
          <div><h3>Connections</h3><p>Secret values are never displayed in the browser.</p></div>
          <div className="connection-card">
            <Server size={18} />
            <div><strong>Production API</strong><span>{apiConfig.baseUrl ? 'Base URL configured' : 'No API base URL configured'}</span></div>
            <span className={`connection-status ${apiConfig.baseUrl ? 'connected' : 'not-connected'}`}>{apiConfig.baseUrl ? 'Configured' : 'Demo only'}</span>
          </div>
        </div>
      </ModuleState>
    </Panel>
  );
}

export function DeploymentSettingsPage({ state, actions, notify, deploymentMode }: { state: DemoState; actions: StateActions; notify: (message: string) => void; deploymentMode: 'cloud' | 'private' }) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={Cloud} eyebrow="ADMINISTRATION" title="Deployment Settings" description="How this Kooshk instance is deployed and reached." />
      <ModuleState state={state} actions={actions}>
        <div className="deployment-cards">
          <div className={`deployment-card ${deploymentMode === 'cloud' ? 'selected' : ''}`}>
            <Cloud size={18} />
            <strong>Cloud SaaS</strong>
            <span>Hosted by Kooshk. Multi-tenant.</span>
          </div>
          <div className={`deployment-card ${deploymentMode === 'private' ? 'selected' : ''}`}>
            <HardDrive size={18} />
            <strong>Private / Self-hosted</strong>
            <span>Runs inside your own infrastructure.</span>
          </div>
        </div>
        <button className="secondary-button" onClick={() => notify('Deployment settings require a verified backend contract')}>Edit deployment</button>
      </ModuleState>
      <PendingNotice>Switching between cloud and self-hosted operation requires a verified backend contract. This page only reflects display state.</PendingNotice>
    </Panel>
  );
}

function SecurityItem({ title, detail, status, icon: Icon }: { title: string; detail: string; status: string; icon: LucideIcon }) {
  const tone = status === 'Implemented' ? 'success' : status === 'Required' || status === 'Demo only' ? 'warning' : 'muted';
  return (
    <div className="security-item">
      <div className="security-item-icon"><Icon size={18} /></div>
      <div><strong>{title}</strong><span>{detail}</span></div>
      <span className={`status-tag ${tone}`}>{status}</span>
    </div>
  );
}

function PreferenceRow({ label, detail, enabled, onToggle }: { label: string; detail: string; enabled: boolean; onToggle: () => void }) {
  return (
    <div className="preference-row">
      <div><strong>{label}</strong><span>{detail}</span></div>
      <button className={`toggle ${enabled ? 'on' : ''}`} onClick={onToggle} aria-pressed={enabled} aria-label={`Toggle ${label}`}><span /></button>
    </div>
  );
}

