import { useState } from 'react';
import {
  Building2,
  Check,
  ClipboardList,
  Clock3,
  Globe,
  Info,
  Lock,
  Mail,
  Shield,
  ShieldAlert,
  Tag,
  UserPlus,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { Panel } from '@/components/panel';
import { ModuleState } from '@/components/module-state';
import { Avatar, ConfirmDialog, DataTable, FilterBar, PageHeader, PendingNotice, StatusTag } from '@/components/ui';
import { demoAuditEvents, demoInvitations, demoMembers, demoTeams } from '@/data/org';
import { useI18n } from '@/i18n/config';
import type { AuditEvent, Role } from '@/data/org';
import type { PageContext } from '@/pages/registry';

function OrgDemoStrip({ children }: { children: string }) {
  return <div className="org-demo-strip"><Info size={14} /> {children}</div>;
}

const ALL_ROLES: Role[] = ['org_owner', 'org_admin', 'member', 'viewer'];

export function OrganizationProfilePage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [confirmEdit, setConfirmEdit] = useState(false);
  return (
    <Panel className="page-panel">
      <PageHeader icon={Building2} eyebrow={t('section.organization').toUpperCase()} title={t('nav.orgProfile')} description={t('org.desc')} />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>{t('org.demoStrip')}</OrgDemoStrip>

        <div className="profile-card">
          <Avatar name="Kooshk Demo" className="large-avatar" />
          <div><strong>{t('org.sampleOrgName')}</strong><span>{t('org.sampleOrgDesc')}</span></div>
          <span className="status-tag info">{t('common.sample')}</span>
        </div>

        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Building2 size={18} /></div><div><span>{t('org.statOrg')}</span><strong>{t('org.sampleOrgShort')}</strong><small>{t('org.sampleTenant')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><Globe size={18} /></div><div><span>{t('org.statWorkspaces')}</span><strong>{t('org.workspacesValue')}</strong><small>{t('org.workspacesDetail')}</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><ShieldAlert size={18} /></div><div><span>{t('org.statStatus')}</span><strong>{t('org.statusValue')}</strong><small>{t('org.statusDetail')}</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('org.workspaceInfoTitle')}</h3><p>{t('org.workspaceInfoDesc')}</p></div>
            <span className="mode-pill demo">{t('org.displayOnly')}</span>
          </div>
          <div className="org-detail-grid">
            <div><span>{t('org.selectedOrgLabel')}</span><strong>{t('org.sampleOrgName')}</strong><small className="session-note">{t('org.selectedOrgNote')}</small></div>
            <div><span>{t('org.workspaceLabel')}</span><strong>{t('org.workspaceValue')}</strong><small className="session-note">{t('org.workspaceNote')}</small></div>
            <div><span>{t('org.deploymentLabel')}</span><strong>{t('org.deploymentValue')}</strong><small className="session-note">{t('org.deploymentNote')}</small></div>
            <div><span>{t('org.usageSummaryLabel')}</span><strong>{t('org.usageSummaryValue')}</strong><small className="session-note">{t('org.usageSummaryNote')}</small></div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>{t('org.settingsTitle')}</h3><p>{t('org.settingsDesc')}</p></div>
          </div>
          <div className="inspection-steps">
            <div><Lock size={15} /> {t('org.settingsStep1')}</div>
            <div><Mail size={15} /> {t('org.settingsStep2')}</div>
          </div>
          <button className="secondary-button" style={{ margin: '0 18px 14px' }} onClick={() => setConfirmEdit(true)}>{t('org.editAction')}</button>
        </div>

        <PendingNotice>{t('org.pending')}</PendingNotice>
      </ModuleState>
      {confirmEdit && (
        <ConfirmDialog
          title={t('org.dialogTitle')}
          body={t('org.dialogBody')}
          confirmLabel={t('common.understood')}
          onConfirm={() => { setConfirmEdit(false); notify(t('org.dialogToast')); }}
          onCancel={() => setConfirmEdit(false)}
        />
      )}
    </Panel>
  );
}

export function MembersPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [profileId, setProfileId] = useState<string | null>(null);
  const filtered = demoMembers
    .filter((member) => (roleFilter === 'All' ? true : member.role === roleFilter))
    .filter((member) => `${member.name} ${member.email} ${member.role}`.toLowerCase().includes(filter.toLowerCase()));
  const profile = profileId ? demoMembers.find((member) => member.id === profileId) ?? null : null;
  return (
    <Panel className="page-panel">
      <PageHeader icon={Users} eyebrow={t('section.organization').toUpperCase()} title={t('nav.members')} description={t('members.desc')} action={t('members.inviteAction')} onAction={() => notify(t('members.inviteToast'))} />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>{t('members.demoStrip')}</OrgDemoStrip>
        <FilterBar value={filter} onChange={setFilter} placeholder={t('members.searchPlaceholder')}>
          <select className="status-filter" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label={t('members.filterLabel')}>
            <option value="All">{t('common.all')}</option>
            {ALL_ROLES.map((role) => <option key={role} value={role}>{t(`roles.label.${role}`)}</option>)}
          </select>
        </FilterBar>
        <DataTable
          columns={[t('members.colMember'), t('members.colEmail'), t('members.colRole'), t('members.colStatus'), t('members.colLastActive'), t('members.colProfile')]}
          rows={filtered.map((member) => ({
            key: member.id,
            cells: [
              <div className="table-document" key="m"><Avatar name={member.name} className="small-avatar" /><div><strong>{member.name}</strong></div></div>,
              member.email,
              t(`roles.label.${member.role}`),
              <StatusTag key="s" status={member.status} />,
              member.lastActive,
              <button key="p" className="text-link" onClick={() => setProfileId(profileId === member.id ? null : member.id)}>{profileId === member.id ? t('common.hide') : t('common.view')}</button>,
            ],
          }))}
        />
        {profile && (
          <div className="collection-detail">
            <div className="execution-detail-head"><strong>{profile.name}</strong><StatusTag status={profile.status} /></div>
            <div className="doc-preview-meta">
              <span><Mail size={13} /> {profile.email}</span>
              <span><Shield size={13} /> {t('members.roleProposed', { role: t(`roles.label.${profile.role}`) })}</span>
              <span><Clock3 size={13} /> {t('members.lastActiveValue', { value: profile.lastActive })}</span>
            </div>
            <span>{t('members.profileNote')}</span>
          </div>
        )}
        <span className="table-footnote">{t('members.footnote')}</span>
      </ModuleState>
    </Panel>
  );
}

export function TeamsPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoTeams.filter((team) => team.name.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={UsersRound} eyebrow={t('section.organization').toUpperCase()} title={t('nav.teams')} description={t('teams.desc')} action={t('teams.newAction')} onAction={() => notify(t('teams.newToast'))} />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>{t('teams.demoStrip')}</OrgDemoStrip>
        <FilterBar value={filter} onChange={setFilter} placeholder={t('teams.searchPlaceholder')} />
        <DataTable
          columns={[t('teams.colTeam'), t('teams.colDescription'), t('teams.colMembers'), t('teams.colDefaultRole'), t('teams.colDetails')]}
          rows={filtered.map((team) => ({
            key: team.id,
            cells: [
              <strong key="n">{team.name}</strong>,
              team.description,
              String(team.members),
              t(`roles.label.${team.role}`),
              <button key="d" className="text-link" onClick={() => setOpenId(openId === team.id ? null : team.id)}>{openId === team.id ? t('common.hide') : t('common.view')}</button>,
            ],
          }))}
        />
        {openId && (() => {
          const team = filtered.find((item) => item.id === openId);
          if (!team) return null;
          return (
            <div className="collection-detail">
              <div className="execution-detail-head"><strong>{team.name}</strong><span className="not-instrumented">{t('teams.sampleTeam')}</span></div>
              <span>{team.description}</span>
              <div className="collection-detail-meta">
                <span><Users size={13} /> {t('teams.membersCount', { count: team.members })}</span>
                <span><Shield size={13} /> {t('teams.defaultRoleValue', { role: t(`roles.label.${team.role}`) })}</span>
              </div>
              <span>{t('teams.detailNote')}</span>
            </div>
          );
        })()}
        <span className="table-footnote">{t('teams.footnote')}</span>
      </ModuleState>
    </Panel>
  );
}

export function RolesPermissionsPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  const matrix: Record<Role, { view: 'yes' | 'no'; ask: 'yes' | 'no'; approve: 'yes' | 'maybe' | 'no'; manage: 'yes' | 'maybe' | 'no' }> = {
    org_owner: { view: 'yes', ask: 'yes', approve: 'yes', manage: 'yes' },
    org_admin: { view: 'yes', ask: 'yes', approve: 'yes', manage: 'yes' },
    member: { view: 'yes', ask: 'yes', approve: 'maybe', manage: 'no' },
    viewer: { view: 'yes', ask: 'no', approve: 'no', manage: 'no' },
  };
  const cell = (value: 'yes' | 'maybe' | 'no') => value === 'yes'
    ? <Check size={15} />
    : value === 'maybe'
      ? <Info size={15} />
      : <X size={15} />;
  return (
    <Panel className="page-panel">
      <PageHeader icon={Shield} eyebrow={t('section.organization').toUpperCase()} title={t('nav.rolesPermissions')} description={t('roles.desc')} />
      <ModuleState state={state} actions={actions}>
        <div className="warning-strip">
          <ShieldAlert size={16} />
          <span>{t('roles.warningPrefix')}<strong>{t('roles.warningStrong')}</strong>{t('roles.warningSuffix')}</span>
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>{t('roles.matrixTitle')}</h3><p>{t('roles.matrixDesc')}</p></div><span className="mode-pill demo">{t('roles.proposalBadge')}</span></div>
          <DataTable
            columns={[t('roles.colRole'), t('roles.colView'), t('roles.colAsk'), t('roles.colApprove'), t('roles.colManage')]}
            rows={ALL_ROLES.map((role) => ({
              key: role,
              cells: [
                <strong key="r">{t(`roles.label.${role}`)}</strong>,
                cell(matrix[role].view),
                cell(matrix[role].ask),
                cell(matrix[role].approve),
                cell(matrix[role].manage),
              ],
            }))}
          />
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>{t('roles.descriptionsTitle')}</h3><p>{t('roles.descriptionsDesc')}</p></div></div>
          <div className="org-detail-grid">
            {ALL_ROLES.map((role) => (
              <div key={role}>
                <span>{t(`roles.label.${role}`)}{t('roles.systemRoleSuffix')}</span>
                <strong>{t(`roles.desc.${role}`)}</strong>
              </div>
            ))}
            <div>
              <span>{t('roles.customRoles')}</span>
              <strong>{t('roles.notAvailable')}</strong>
              <small className="session-note">{t('roles.customRolesNote')}</small>
            </div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>{t('roles.policyTitle')}</h3><p>{t('roles.policyDesc')}</p></div></div>
          <div className="inspection-steps">
            <div><Shield size={15} /> {t('roles.policy1')}</div>
            <div><Lock size={15} /> {t('roles.policy2')}</div>
            <div><Info size={15} /> {t('roles.policy3')}</div>
          </div>
        </div>

        <PendingNotice>{t('roles.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function InvitationsPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('member');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const invited = email.trim().length > 3 && email.includes('@');
  return (
    <Panel className="page-panel">
      <PageHeader icon={UserPlus} eyebrow={t('section.organization').toUpperCase()} title={t('nav.invitations')} description={t('invites.desc')} />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>{t('invites.demoStrip')}</OrgDemoStrip>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>{t('invites.formTitle')}</h3><p>{t('invites.formDesc')}</p></div><span className="mode-pill demo">{t('common.notConnected')}</span></div>
          <form className="invite-form" onSubmit={(event) => { event.preventDefault(); if (invited) setConfirmOpen(true); }}>
            <label>
              {t('invites.emailLabel')}
              <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder={t('invites.emailPlaceholder')} aria-label={t('invites.emailAria')} />
            </label>
            <label>
              {t('invites.roleLabel')}
              <select value={role} onChange={(event) => setRole(event.target.value as Role)} aria-label={t('invites.roleLabel')}>
                {ALL_ROLES.map((option) => <option key={option} value={option}>{t(`roles.label.${option}`)}</option>)}
              </select>
            </label>
            <button className="primary-button" type="submit" disabled={!invited}>{t('invites.sendAction')}</button>
          </form>
          <span className="table-footnote">{t('invites.formFootnote')}</span>
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>{t('invites.listTitle')}</h3><p>{t('invites.listDesc')}</p></div><span className="mode-pill demo">{t('common.demo')}</span></div>
          <DataTable
            columns={[t('invites.colInvitee'), t('invites.colProposedRole'), t('invites.colStatus'), t('invites.colSent'), t('invites.colExpires')]}
            rows={demoInvitations.map((invitation) => ({
              key: invitation.id,
              cells: [
                <strong key="e">{invitation.email}</strong>,
                t(`roles.label.${invitation.role}`),
                <StatusTag key="s" status={invitation.status} />,
                invitation.sent,
                <span key="x" className={invitation.expired ? 'expired-text' : ''}>{invitation.expires}</span>,
              ],
            }))}
          />
          <span className="table-footnote">{t('invites.listFootnote')}</span>
        </div>

        <PendingNotice>{t('invites.pending')}</PendingNotice>
      </ModuleState>
      {confirmOpen && (
        <ConfirmDialog
          title={t('invites.dialogTitle')}
          body={t('invites.dialogBody', { email: email.trim() })}
          confirmLabel={t('common.understood')}
          onConfirm={() => { setConfirmOpen(false); notify(t('invites.dialogToast')); setEmail(''); }}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </Panel>
  );
}

export function ActivityLogPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [range, setRange] = useState<'24h' | '7d' | '30d'>('7d');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoAuditEvents
    .filter((event: AuditEvent) => (severityFilter === 'All' ? true : event.severity === severityFilter.toLowerCase()))
    .filter((event: AuditEvent) => `${event.actor} ${event.action} ${event.target}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={ClipboardList} eyebrow={t('section.administration').toUpperCase()} title={t('nav.activityLog')} description={t('activity.desc')} action={t('activity.exportAction')} onAction={() => notify(t('activity.exportToast'))} />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>{t('activity.demoStrip')}</OrgDemoStrip>

        <div className="range-bar">
          <div className="range-options" role="group" aria-label={t('analytics.rangeLabel')}>
            {([
              { id: '24h', key: 'activity.range24h' },
              { id: '7d', key: 'activity.range7d' },
              { id: '30d', key: 'activity.range30d' },
            ] as const).map((option) => (
              <button key={option.id} className={`range-option ${range === option.id ? 'selected' : ''}`} onClick={() => setRange(option.id)}>{t(option.key)}</button>
            ))}
          </div>
          <span className="range-note">{t('activity.rangeNote')}</span>
        </div>

        <FilterBar value={filter} onChange={setFilter} placeholder={t('activity.searchPlaceholder')}>
          <select className="status-filter" value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)} aria-label={t('activity.filterLabel')}>
            <option value="All">{t('common.all')}</option>
            <option value="Info">{t('status.info')}</option>
            <option value="Warning">{t('status.warning')}</option>
            <option value="Critical">{t('status.critical')}</option>
          </select>
        </FilterBar>
        <DataTable
          columns={[t('activity.colTime'), t('activity.colActor'), t('activity.colAction'), t('activity.colTarget'), t('activity.colSeverity'), t('activity.colDetails')]}
          rows={filtered.map((event: AuditEvent) => ({
            key: event.id,
            cells: [
              event.time,
              <strong key="a">{event.actor}</strong>,
              event.action,
              event.target,
              <StatusTag key="s" status={event.severity === 'critical' ? 'Needs review' : event.severity === 'warning' ? 'Pending' : 'Info'} />,
              <button key="d" className="text-link" onClick={() => setOpenId(openId === event.id ? null : event.id)}>{openId === event.id ? t('common.hide') : t('common.view')}</button>,
            ],
          }))}
        />
        {openId && (() => {
          const event = filtered.find((item: AuditEvent) => item.id === openId);
          if (!event) return null;
          return (
            <div className="collection-detail">
              <div className="execution-detail-head"><strong>{event.action}</strong><StatusTag status={event.severity === 'critical' ? 'Needs review' : event.severity === 'warning' ? 'Pending' : 'Info'} /></div>
              <div className="collection-detail-meta">
                <span><Clock3 size={13} /> {event.time}</span>
                <span><Users size={13} /> {t('activity.actorMeta', { value: event.actor })}</span>
                <span><Tag size={13} /> {t('activity.targetMeta', { value: event.target })}</span>
              </div>
              <span>{t('activity.detailNote')}</span>
            </div>
          );
        })()}

        <PendingNotice>{t('activity.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}
