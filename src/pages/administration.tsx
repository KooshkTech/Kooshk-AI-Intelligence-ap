import { useState } from 'react';
import { apiConfig } from '@/lib/api';
import { getSessionUser, getAuthToken } from '@/lib/session';
import { Activity, Cloud, Gauge, HardDrive, Info, KeyRound, LockKeyhole, Server, Settings, ShieldAlert, ShieldCheck, Sliders, Users, type LucideIcon } from 'lucide-react';
import { Panel } from '@/components/panel';
import { ModuleState } from '@/components/module-state';
import { DataTable, FilterBar, PageHeader, PendingNotice, StatePanel, StatusTag } from '@/components/ui';
import { demoHealthIncidents, demoSecurityEvents } from '@/data/demo';
import { useI18n } from '@/i18n/config';
import type { DemoState } from '@/types';
import type { PageContext } from '@/pages/registry';
import type { StateActions } from '@/components/ui';

export function SecurityCenterPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [eventFilter, setEventFilter] = useState('All');
  const user = getSessionUser();
  const hasToken = getAuthToken() !== null;
  const filteredEvents = demoSecurityEvents
    .filter((event) => (eventFilter === 'All' ? true : event.severity === eventFilter))
    .filter((event) => `${event.event} ${event.actor} ${event.detail}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={ShieldCheck} eyebrow={t('section.administration').toUpperCase()} title={t('nav.securityCenter')} description={t('security.desc')} />
      <ModuleState state={state} actions={actions}>
        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><KeyRound size={18} /></div><div><span>{t('security.authLabel')}</span><strong>{user ? t('security.signedIn') : t('security.signedOut')}</strong><small>{user ? t('security.inMemoryFor', { name: user.username }) : t('security.noActiveSession')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><LockKeyhole size={18} /></div><div><span>{t('security.tokenHandling')}</span><strong>{hasToken ? t('security.memoryOnly') : t('security.noneHeld')}</strong><small>{t('security.neverInStorage')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><Gauge size={18} /></div><div><span>{t('security.rateLimiting')}</span><strong>{t('common.notExposed')}</strong><small>{t('security.backendUnavailable')}</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('security.sessionTitle')}</h3><p>{t('security.sessionDesc')}</p></div>
            <span className="mode-pill live">{t('security.liveFromSession')}</span>
          </div>
          <div className="security-session-grid">
            <div><span>{t('security.signedInUser')}</span><strong>{user ? user.username : t('security.signedOutDash')}</strong></div>
            <div><span>{t('security.tokenPresent')}</span><strong>{hasToken ? t('security.yesInMemory') : t('security.no')}</strong></div>
            <div><span>{t('security.tokenLifetime')}</span><strong>{t('common.unknown')}</strong><small className="session-note">{t('security.tokenLifetimeNote')}</small></div>
            <div><span>{t('security.sessionExpiry')}</span><strong>{t('security.sessionExpiryVal')}</strong><small className="session-note">{t('security.sessionExpiryNote')}</small></div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('security.roleModelTitle')}</h3><p>{t('security.roleModelDesc')}</p></div>
          </div>
          <div className="inspection-steps">
            <div><ShieldAlert size={15} /> {t('security.roleStep1')}</div>
            <div><Users size={15} /> {t('security.roleStep2')}</div>
            <div><Info size={15} /> {t('security.roleStep3')}</div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('security.eventsTitle')}</h3><p>{t('security.eventsDesc')}</p></div>
            <span className="mode-pill demo">{t('common.demoSampleData')}</span>
          </div>
          <FilterBar value={filter} onChange={setFilter} placeholder={t('security.searchEvents')}>
            <select className="status-filter" value={eventFilter} onChange={(event) => setEventFilter(event.target.value)} aria-label={t('security.filterEvents')}>
              <option value="All">{t('common.all')}</option>
              <option value="Info">{t('status.info')}</option>
              <option value="Warning">{t('status.warning')}</option>
            </select>
          </FilterBar>
          <DataTable
            columns={[t('security.colEvent'), t('security.colActor'), t('security.colSeverity'), t('security.colDetail'), t('security.colTime')]}
            rows={filteredEvents.map((event) => ({
              key: event.id,
              cells: [<strong key="e">{event.event}</strong>, event.actor, <StatusTag key="s" status={event.severity === 'Warning' ? 'Needs review' : 'Info'} />, event.detail, event.time],
            }))}
          />
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('security.configTitle')}</h3><p>{t('security.configDesc')}</p></div>
          </div>
          <div className="security-grid">
            <SecurityItem title={t('security.itemSession')} detail={t('security.itemSessionDetail')} status="Implemented" icon={LockKeyhole} />
            <SecurityItem title={t('security.itemHygiene')} detail={t('security.itemHygieneDetail')} status="Implemented" icon={ShieldCheck} />
            <SecurityItem title={t('security.itemAccess')} detail={t('security.itemAccessDetail')} status="Demo only" icon={Activity} />
            <SecurityItem title={t('security.itemAudit')} detail={t('security.itemAuditDetail')} status="Unavailable" icon={Activity} />
            <SecurityItem title={t('security.itemIsolation')} detail={t('security.itemIsolationDetail')} status="Required" icon={Users} />
            <SecurityItem title={t('security.itemPrompt')} detail={t('security.itemPromptDetail')} status="Unavailable" icon={ShieldAlert} />
          </div>
        </div>

        <PendingNotice>{t('security.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function AuditLogsPage({ state, actions }: { state: DemoState; actions: StateActions }) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={Activity} eyebrow={t('section.administration').toUpperCase()} title={t('nav.auditLogs')} description={t('audit.desc')} />
      <ModuleState state={state} actions={actions}>
        <StatePanel state="unavailable" title={t('audit.unavailTitle')} message={t('audit.unavailMsg')} actions={actions} />
      </ModuleState>
    </Panel>
  );
}

const HEALTH_SERVICES: { nameKey: string; detailKey: string; icon: LucideIcon }[] = [
  { nameKey: 'health.svc.fastapi', detailKey: 'health.svc.fastapiDetail', icon: Server },
  { nameKey: 'health.svc.postgres', detailKey: 'health.svc.postgresDetail', icon: HardDrive },
  { nameKey: 'health.svc.qdrant', detailKey: 'health.svc.qdrantDetail', icon: Gauge },
  { nameKey: 'health.svc.redis', detailKey: 'health.svc.redisDetail', icon: Cloud },
  { nameKey: 'health.svc.langgraph', detailKey: 'health.svc.langgraphDetail', icon: Activity },
];

export function SystemHealthPage({ state, actions }: { state: DemoState; actions: StateActions }) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={Server} eyebrow={t('section.administration').toUpperCase()} title={t('nav.systemHealth')} description={t('health.desc')} />
      <ModuleState state={state} actions={actions}>
        <div className="org-demo-strip">{t('health.notice')}</div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('health.serviceStatusTitle')}</h3><p>{t('health.serviceStatusDesc')}</p></div>
            <span className="mode-pill live">{t('health.honestlyUnknown')}</span>
          </div>
          <div className="health-grid">
            {HEALTH_SERVICES.map((service) => (
              <div className="health-row" key={service.nameKey}>
                <div className="cache-icon"><service.icon size={16} /></div>
                <div><strong>{t(service.nameKey)}</strong><span>{t(service.detailKey)}</span></div>
                <strong className="cache-value">{t('common.unknown')}</strong>
              </div>
            ))}
          </div>
          <div className="inspection-steps" style={{ margin: '10px 18px 14px' }}>
            <div><Info size={15} /> {t('health.serviceNote')}</div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('health.connectionTitle')}</h3><p>{t('health.connectionDesc')}</p></div>
            <span className="mode-pill live">{t('health.liveLocalConfig')}</span>
          </div>
          <div className="connection-card" style={{ margin: '10px 18px 14px' }}>
            <Server size={18} />
            <div><strong>{t('health.prodApi')}</strong><span>{apiConfig.baseUrl ? t('health.baseUrlConfiguredHealth') : t('health.noBaseUrl')}</span></div>
            <span className={`connection-status ${apiConfig.baseUrl ? 'connected' : 'not-connected'}`}>{apiConfig.baseUrl ? t('health.configured') : t('health.demoOnly')}</span>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('health.incidentsTitle')}</h3><p>{t('health.incidentsDesc')}</p></div>
            <span className="mode-pill demo">{t('common.demoSampleData')}</span>
          </div>
          <DataTable
            columns={[t('health.colIncident'), t('health.colStarted'), t('health.colDuration'), t('health.colStatus')]}
            rows={demoHealthIncidents.map((incident) => ({
              key: incident.id,
              cells: [<strong key="n">{incident.title}</strong>, incident.started, incident.duration, <StatusTag key="s" status={incident.status} />],
            }))}
          />
          <span className="table-footnote">{t('health.incidentsFootnote')}</span>
        </div>

        <PendingNotice>{t('health.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

const KNOWN_COMPONENTS: { nameKey: string; detailKey: string; icon: LucideIcon }[] = [
  { nameKey: 'models.compFastapi', detailKey: 'models.compFastapiDetail', icon: Server },
  { nameKey: 'models.compQdrant', detailKey: 'models.compQdrantDetail', icon: HardDrive },
  { nameKey: 'models.compPipeline', detailKey: 'models.compPipelineDetail', icon: Activity },
];

export function ModelConfigurationPage({ state, actions, notify }: { state: DemoState; actions: StateActions; notify: (message: string) => void }) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={Sliders} eyebrow={t('section.administration').toUpperCase()} title={t('nav.modelConfiguration')} description={t('models.desc')} />
      <ModuleState state={state} actions={actions}>
        <div className="org-demo-strip">{t('models.notice')}</div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('models.componentsTitle')}</h3><p>{t('models.componentsDesc')}</p></div>
            <span className="mode-pill live">{t('models.knownComponents')}</span>
          </div>
          <div className="security-grid" style={{ margin: '10px 18px 14px' }}>
            {KNOWN_COMPONENTS.map((component) => (
              <div className="security-item" key={component.nameKey}>
                <div className="security-item-icon"><component.icon size={18} /></div>
                <div><strong>{t(component.nameKey)}</strong><span>{t(component.detailKey)}</span></div>
                <span className="status-tag muted">{t('common.notExposed')}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('health.connectionTitle')}</h3><p>{t('models.connectionDesc')}</p></div>
            <span className="mode-pill live">{t('health.liveLocalConfig')}</span>
          </div>
          <div className="connection-card" style={{ margin: '10px 18px 14px' }}>
            <Server size={18} />
            <div><strong>{t('health.prodApi')}</strong><span>{apiConfig.baseUrl ? t('models.baseUrlConfigured') : t('health.noBaseUrl')}</span></div>
            <span className={`connection-status ${apiConfig.baseUrl ? 'connected' : 'not-connected'}`}>{apiConfig.baseUrl ? t('health.configured') : t('health.demoOnly')}</span>
          </div>
        </div>

        <StatePanel state="unavailable" title={t('models.unavailTitle')} message={t('models.unavailMsg')} actions={actions} />

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('models.defaultsTitle')}</h3><p>{t('models.defaultsDesc')}</p></div>
          </div>
          <div className="inspection-steps" style={{ margin: '0 18px 14px' }}>
            <div><Sliders size={15} /> {t('models.defaultStep1')}</div>
            <div><Info size={15} /> {t('models.defaultStep2')}</div>
          </div>
          <button className="secondary-button" style={{ margin: '0 18px 14px' }} onClick={() => notify(t('models.saveToast'))}>{t('models.saveDefaults')}</button>
        </div>

        <PendingNotice>{t('models.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function SettingsPage({ state, actions, notify, deploymentMode }: { state: DemoState; actions: StateActions; notify: (message: string) => void; deploymentMode: 'cloud' | 'private' }) {
  const { t } = useI18n();
  const [preferences, setPreferences] = useState({ citations: true, compact: false, alerts: true });
  const toggle = (key: keyof typeof preferences) => setPreferences((current) => ({ ...current, [key]: !current[key] }));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Settings} eyebrow={t('section.administration').toUpperCase()} title={t('nav.settings')} description={t('settings.desc')} />
      <ModuleState state={state} actions={actions}>
        <div className="settings-section">
          <div><h3>{t('settings.prefsTitle')}</h3><p>{t('settings.prefsDesc')}</p></div>
          <div className="preference-list">
            <PreferenceRow label={t('settings.citationsLabel')} detail={t('settings.citationsDetail')} enabled={preferences.citations} onToggle={() => toggle('citations')} toggleAria={t('settings.toggleAria', { label: t('settings.citationsLabel') })} />
            <PreferenceRow label={t('settings.compactLabel')} detail={t('settings.compactDetail')} enabled={preferences.compact} onToggle={() => toggle('compact')} toggleAria={t('settings.toggleAria', { label: t('settings.compactLabel') })} />
            <PreferenceRow label={t('settings.alertsLabel')} detail={t('settings.alertsDetail')} enabled={preferences.alerts} onToggle={() => toggle('alerts')} toggleAria={t('settings.toggleAria', { label: t('settings.alertsLabel') })} />
          </div>
        </div>
        <div className="settings-section">
          <div><h3>{t('settings.deploymentTitle')}</h3><p>{t('settings.deploymentDesc')}</p></div>
          <div className="deployment-cards">
            <div className={`deployment-card ${deploymentMode === 'cloud' ? 'selected' : ''}`}>
              <Cloud size={18} />
              <strong>{t('settings.cloudTitle')}</strong>
              <span>{t('settings.cloudDesc')}</span>
            </div>
            <div className={`deployment-card ${deploymentMode === 'private' ? 'selected' : ''}`}>
              <HardDrive size={18} />
              <strong>{t('settings.privateTitle')}</strong>
              <span>{t('settings.privateDesc')}</span>
            </div>
          </div>
          <button className="secondary-button" onClick={() => notify(t('settings.deploymentToast'))}>{t('settings.changeDeployment')}</button>
        </div>
        <div className="settings-section">
          <div><h3>{t('settings.connectionsTitle')}</h3><p>{t('settings.connectionsDesc')}</p></div>
          <div className="connection-card">
            <Server size={18} />
            <div><strong>{t('health.prodApi')}</strong><span>{apiConfig.baseUrl ? t('settings.baseUrlConfigured') : t('health.noBaseUrl')}</span></div>
            <span className={`connection-status ${apiConfig.baseUrl ? 'connected' : 'not-connected'}`}>{apiConfig.baseUrl ? t('health.configured') : t('health.demoOnly')}</span>
          </div>
        </div>
      </ModuleState>
    </Panel>
  );
}

export function DeploymentSettingsPage({ state, actions, notify, deploymentMode }: { state: DemoState; actions: StateActions; notify: (message: string) => void; deploymentMode: 'cloud' | 'private' }) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={Cloud} eyebrow={t('section.administration').toUpperCase()} title={t('nav.deploymentSettings')} description={t('deploy.desc')} />
      <ModuleState state={state} actions={actions}>
        <div className="deployment-cards">
          <div className={`deployment-card ${deploymentMode === 'cloud' ? 'selected' : ''}`}>
            <Cloud size={18} />
            <strong>{t('settings.cloudTitle')}</strong>
            <span>{t('settings.cloudDesc')}</span>
          </div>
          <div className={`deployment-card ${deploymentMode === 'private' ? 'selected' : ''}`}>
            <HardDrive size={18} />
            <strong>{t('settings.privateTitle')}</strong>
            <span>{t('settings.privateDesc')}</span>
          </div>
        </div>
        <button className="secondary-button" onClick={() => notify(t('deploy.editToast'))}>{t('deploy.editAction')}</button>
      </ModuleState>
      <PendingNotice>{t('deploy.pending')}</PendingNotice>
    </Panel>
  );
}

const SECURITY_STATUS_KEYS: Record<'Implemented' | 'Demo only' | 'Unavailable' | 'Required', string> = {
  Implemented: 'security.statusImplemented',
  'Demo only': 'security.statusDemoOnly',
  Unavailable: 'security.statusUnavailable',
  Required: 'security.statusRequired',
};

function SecurityItem({ title, detail, status, icon: Icon }: { title: string; detail: string; status: 'Implemented' | 'Demo only' | 'Unavailable' | 'Required'; icon: LucideIcon }) {
  const { t } = useI18n();
  const tone = status === 'Implemented' ? 'success' : status === 'Required' || status === 'Demo only' ? 'warning' : 'muted';
  return (
    <div className="security-item">
      <div className="security-item-icon"><Icon size={18} /></div>
      <div><strong>{title}</strong><span>{detail}</span></div>
      <span className={`status-tag ${tone}`}>{t(SECURITY_STATUS_KEYS[status])}</span>
    </div>
  );
}

function PreferenceRow({ label, detail, enabled, onToggle, toggleAria }: { label: string; detail: string; enabled: boolean; onToggle: () => void; toggleAria: string }) {
  return (
    <div className="preference-row">
      <div><strong>{label}</strong><span>{detail}</span></div>
      <button className={`toggle ${enabled ? 'on' : ''}`} onClick={onToggle} aria-pressed={enabled} aria-label={toggleAria}><span /></button>
    </div>
  );
}
