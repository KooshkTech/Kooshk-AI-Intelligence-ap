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
import { demoAuditEvents, demoInvitations, demoMembers, demoTeams, roleDescriptions, roleLabels } from '@/data/org';
import type { AuditEvent, Role } from '@/data/org';
import type { PageContext } from '@/pages/registry';

function OrgDemoStrip({ children }: { children: string }) {
  return <div className="org-demo-strip"><Info size={14} /> {children}</div>;
}

const ALL_ROLES: Role[] = ['org_owner', 'org_admin', 'member', 'viewer'];

export function OrganizationProfilePage({ state, actions, notify }: PageContext) {
  const [confirmEdit, setConfirmEdit] = useState(false);
  return (
    <Panel className="page-panel">
      <PageHeader icon={Building2} eyebrow="ORGANIZATION" title="Organization Profile" description="Identity, workspace context, and organization status — sample data until an organization contract exists." />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>This organization and every value below are sample data. The backend does not yet serve organization records, so nothing here reflects a real tenant.</OrgDemoStrip>

        <div className="profile-card">
          <Avatar name="Kooshk Demo" className="large-avatar" />
          <div><strong>Kooshk Demo (sample)</strong><span>Demo organization — sample data</span></div>
          <span className="status-tag info">Sample</span>
        </div>

        <div className="module-stats">
          <div className="mini-stat"><div className="mini-stat-icon blue"><Building2 size={18} /></div><div><span>Organization</span><strong>Kooshk Demo</strong><small>Sample tenant</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon green"><Globe size={18} /></div><div><span>Workspaces</span><strong>1 (visual only)</strong><small>Workspace concept not yet served</small></div></div>
          <div className="mini-stat"><div className="mini-stat-icon orange"><ShieldAlert size={18} /></div><div><span>Status</span><strong>Active (sample)</strong><small>Not verified against backend</small></div></div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Workspace information</h3><p>What the shell shows today, and what it means.</p></div>
            <span className="mode-pill demo">Demo · display-only</span>
          </div>
          <div className="org-detail-grid">
            <div><span>Selected organization</span><strong>Kooshk Demo (sample)</strong><small className="session-note">Chosen in the sidebar selector. Selecting it does not authorize anything in the backend — every real permission check happens server-side.</small></div>
            <div><span>Workspace</span><strong>Default workspace (sample)</strong><small className="session-note">A single sample workspace is displayed. Real workspaces need an organization contract.</small></div>
            <div><span>Deployment</span><strong>Cloud SaaS (display)</strong><small className="session-note">Deployment model is presentation state only.</small></div>
            <div><span>Organization usage summary</span><strong>12,480 queries · 48 GB (demo)</strong><small className="session-note">Mirrors the demo usage figures; no metering is connected.</small></div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header">
            <div><h3>Organization settings</h3><p>Editing requires a backend organization contract.</p></div>
          </div>
          <div className="inspection-steps">
            <div><Lock size={15} /> Renaming the organization, setting domains, and changing regional settings are unavailable — no verified contract.</div>
            <div><Mail size={15} /> Email domain capture for invite allow-listing will appear once invitations are connected.</div>
          </div>
          <button className="secondary-button" style={{ margin: '0 18px 14px' }} onClick={() => setConfirmEdit(true)}>Edit organization</button>
        </div>

        <PendingNotice>Organization profile, workspaces, and organization-level usage summaries require a verified backend organization contract.</PendingNotice>
      </ModuleState>
      {confirmEdit && (
        <ConfirmDialog
          title="Organization editing is unavailable"
          body="No backend organization contract is connected, so this dialog cannot save anything. It exists to show the intended confirmation flow."
          confirmLabel="Understood"
          onConfirm={() => { setConfirmEdit(false); notify('Nothing was changed — organization editing is not connected yet'); }}
          onCancel={() => setConfirmEdit(false)}
        />
      )}
    </Panel>
  );
}

export function MembersPage({ state, actions, notify }: PageContext) {
  const [filter, setFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [profileId, setProfileId] = useState<string | null>(null);
  const filtered = demoMembers
    .filter((member) => (roleFilter === 'All' ? true : member.role === roleFilter))
    .filter((member) => `${member.name} ${member.email} ${member.role}`.toLowerCase().includes(filter.toLowerCase()));
  const profile = profileId ? demoMembers.find((member) => member.id === profileId) ?? null : null;
  return (
    <Panel className="page-panel">
      <PageHeader icon={Users} eyebrow="ORGANIZATION" title="Members" description="Directory of people with access to this sample organization." action="Invite member" onAction={() => notify('Invitations are not connected yet — use the Invitations page to see the intended flow')} />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>All members are sample data. Role labels show the proposed model; the backend does not yet expose or enforce roles.</OrgDemoStrip>
        <FilterBar value={filter} onChange={setFilter} placeholder="Search members">
          <select className="status-filter" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label="Filter by role">
            <option>All</option>
            {ALL_ROLES.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
          </select>
        </FilterBar>
        <DataTable
          columns={['Member', 'Email', 'Role', 'Status', 'Last active', 'Profile']}
          rows={filtered.map((member) => ({
            key: member.id,
            cells: [
              <div className="table-document" key="m"><Avatar name={member.name} className="small-avatar" /><div><strong>{member.name}</strong></div></div>,
              member.email,
              roleLabels[member.role],
              <StatusTag key="s" status={member.status} />,
              member.lastActive,
              <button key="p" className="text-link" onClick={() => setProfileId(profileId === member.id ? null : member.id)}>{profileId === member.id ? 'Hide' : 'View'}</button>,
            ],
          }))}
        />
        {profile && (
          <div className="collection-detail">
            <div className="execution-detail-head"><strong>{profile.name}</strong><StatusTag status={profile.status} /></div>
            <div className="doc-preview-meta">
              <span><Mail size={13} /> {profile.email}</span>
              <span><Shield size={13} /> Role: {roleLabels[profile.role]} (proposed)</span>
              <span><Clock3 size={13} /> Last active: {profile.lastActive}</span>
            </div>
            <span>Member profile management (role changes, removal) requires a verified backend contract. The role shown is display-only — it never grants or restricts anything.</span>
          </div>
        )}
        <span className="table-footnote">Demo members — sample data only. Inviting, role changes, and removal need a verified backend contract.</span>
      </ModuleState>
    </Panel>
  );
}

export function TeamsPage({ state, actions, notify }: PageContext) {
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoTeams.filter((team) => team.name.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={UsersRound} eyebrow="ORGANIZATION" title="Teams" description="Groups that share collections and permissions." action="New team" onAction={() => notify('Team creation requires a verified backend contract — nothing was created')} />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>Teams below are sample data. Team membership and its effect on permissions are backend concepts that are not connected.</OrgDemoStrip>
        <FilterBar value={filter} onChange={setFilter} placeholder="Search teams" />
        <DataTable
          columns={['Team', 'Description', 'Members', 'Default role', 'Details']}
          rows={filtered.map((team) => ({
            key: team.id,
            cells: [<strong key="n">{team.name}</strong>, team.description, String(team.members), roleLabels[team.role],
              <button key="d" className="text-link" onClick={() => setOpenId(openId === team.id ? null : team.id)}>{openId === team.id ? 'Hide' : 'View'}</button>],
          }))}
        />
        {openId && (() => {
          const team = filtered.find((item) => item.id === openId);
          if (!team) return null;
          return (
            <div className="collection-detail">
              <div className="execution-detail-head"><strong>{team.name}</strong><span className="not-instrumented">Sample team</span></div>
              <span>{team.description}</span>
              <div className="collection-detail-meta">
                <span><Users size={13} /> {team.members} members (sample)</span>
                <span><Shield size={13} /> Default role: {roleLabels[team.role]} (proposed)</span>
              </div>
              <span>Member lists per team, adding/removing members, and team-scoped permissions require a verified backend contract.</span>
            </div>
          );
        })()}
        <span className="table-footnote">Demo teams — sample data only.</span>
      </ModuleState>
    </Panel>
  );
}

export function RolesPermissionsPage({ state, actions }: PageContext) {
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
      <PageHeader icon={Shield} eyebrow="ORGANIZATION" title="Roles & Permissions" description="The proposed role model, with an explicit line between what is displayed and what is enforced." />
      <ModuleState state={state} actions={actions}>
        <div className="warning-strip">
          <ShieldAlert size={16} />
          <span>Everything on this page is a <strong>proposed model</strong>. The backend does not yet expose roles, and nothing in this frontend enforces permissions. Real authorization happens only server-side.</span>
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>Permission matrix</h3><p>Check = included in the proposal · Info = requires approval or context · X = excluded.</p></div><span className="mode-pill demo">Proposal</span></div>
          <DataTable
            columns={['Role', 'View knowledge', 'Ask questions', 'Approve SQL', 'Manage members']}
            rows={ALL_ROLES.map((role) => ({
              key: role,
              cells: [
                <strong key="r">{roleLabels[role]}</strong>,
                cell(matrix[role].view),
                cell(matrix[role].ask),
                cell(matrix[role].approve),
                cell(matrix[role].manage),
              ],
            }))}
          />
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>Role descriptions</h3><p>System roles are fixed; custom roles are a future capability.</p></div></div>
          <div className="org-detail-grid">
            {ALL_ROLES.map((role) => (
              <div key={role}>
                <span>{roleLabels[role]}{role === 'org_owner' || role === 'org_admin' || role === 'member' || role === 'viewer' ? ' · system role' : ''}</span>
                <strong>{roleDescriptions[role]}</strong>
              </div>
            ))}
            <div>
              <span>Custom roles</span>
              <strong>Not available</strong>
              <small className="session-note">Defining custom roles requires a backend contract. When supported, they will be listed here separately from system roles.</small>
            </div>
          </div>
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>Access policy presentation</h3><p>How access decisions will work once the backend provides them.</p></div></div>
          <div className="inspection-steps">
            <div><Shield size={15} /> Every allow/deny decision will be made by the backend per request. This UI will only display the outcome it receives (for example, a 403).</div>
            <div><Lock size={15} /> This frontend will never hide a page and treat it as protected. Hiding is presentation; enforcement is the backend's job.</div>
            <div><Info size={15} /> Organization switching in the sidebar changes what is displayed, never what the caller may access.</div>
          </div>
        </div>

        <PendingNotice>Roles, permission checks, and policy evaluation require a verified backend contract. The matrix above is a design proposal, not an access control list.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function InvitationsPage({ state, actions, notify }: PageContext) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('member');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const invited = email.trim().length > 3 && email.includes('@');
  return (
    <Panel className="page-panel">
      <PageHeader icon={UserPlus} eyebrow="ORGANIZATION" title="Invitations" description="Invite flow, invitation states, and expiry — no invitation can actually be sent yet." />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>Invitation sending is not connected. The form below validates input locally and clearly states that nothing is sent.</OrgDemoStrip>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>Invite a member</h3><p>Interface preview. Submitting will not send an email or create an invitation.</p></div><span className="mode-pill demo">Not connected</span></div>
          <form className="invite-form" onSubmit={(event) => { event.preventDefault(); if (invited) setConfirmOpen(true); }}>
            <label>
              Email address
              <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="colleague@yourcompany.com" aria-label="Invitee email address" />
            </label>
            <label>
              Proposed role
              <select value={role} onChange={(event) => setRole(event.target.value as Role)} aria-label="Proposed role">
                {ALL_ROLES.map((option) => <option key={option} value={option}>{roleLabels[option]}</option>)}
              </select>
            </label>
            <button className="primary-button" type="submit" disabled={!invited}>Send invitation</button>
          </form>
          <span className="table-footnote">Nothing is transmitted: no email service, invitation endpoint, or token flow is connected. The confirmation dialog explains this when submitted.</span>
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>Invitation list</h3><p>Sample states the list will show once connected.</p></div><span className="mode-pill demo">Demo</span></div>
          <DataTable
            columns={['Invitee', 'Proposed role', 'Status', 'Sent', 'Expires']}
            rows={demoInvitations.map((invitation) => ({
              key: invitation.id,
              cells: [
                <strong key="e">{invitation.email}</strong>,
                roleLabels[invitation.role],
                <StatusTag key="s" status={invitation.status} />,
                invitation.sent,
                <span key="x" className={invitation.expired ? 'expired-text' : ''}>{invitation.expires}</span>,
              ],
            }))}
          />
          <span className="table-footnote">Sample invitations. Revoking, resending, and expiry enforcement require a verified backend contract.</span>
        </div>

        <PendingNotice>Sending, accepting, expiring, and revoking invitations are backend capabilities that are not connected yet.</PendingNotice>
      </ModuleState>
      {confirmOpen && (
        <ConfirmDialog
          title="This invitation cannot be sent"
          body={`Invitations are not connected to a backend yet. In the finished flow, ${email.trim()} would receive an email with a single-use link expiring after 7 days. Nothing has been sent.`}
          confirmLabel="Understood"
          onConfirm={() => { setConfirmOpen(false); notify('Nothing was sent — the invitation service is not connected yet'); setEmail(''); }}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </Panel>
  );
}

export function ActivityLogPage({ state, actions, notify }: PageContext) {
  const [filter, setFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoAuditEvents
    .filter((event: AuditEvent) => (severityFilter === 'All' ? true : event.severity === severityFilter.toLowerCase()))
    .filter((event: AuditEvent) => `${event.actor} ${event.action} ${event.target}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={ClipboardList} eyebrow="ADMINISTRATION" title="Activity Log" description="Administrative and security event history. Sample entries illustrate the intended interface." action="Export log" onAction={() => notify('Export is unavailable — no audit event feed is connected, so there is nothing to export')} />
      <ModuleState state={state} actions={actions}>
        <OrgDemoStrip>Entries below are sample data. No audit event feed is connected, so nothing here is a real event from your organization.</OrgDemoStrip>

        <div className="range-bar">
          <div className="range-options" role="group" aria-label="Date range">
            {['Last 24 hours', 'Last 7 days', 'Last 30 days'].map((option) => (
              <button key={option} className={`range-option ${option === 'Last 7 days' ? 'selected' : ''}`}>{option}</button>
            ))}
          </div>
          <span className="range-note">Date ranges will filter real events once an audit contract exists.</span>
        </div>

        <FilterBar value={filter} onChange={setFilter} placeholder="Search events">
          <select className="status-filter" value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)} aria-label="Filter by severity">
            <option>All</option><option>Info</option><option>Warning</option><option>Critical</option>
          </select>
        </FilterBar>
        <DataTable
          columns={['Time', 'Actor', 'Action', 'Target', 'Severity', 'Details']}
          rows={filtered.map((event: AuditEvent) => ({
            key: event.id,
            cells: [
              event.time,
              <strong key="a">{event.actor}</strong>,
              event.action,
              event.target,
              <StatusTag key="s" status={event.severity === 'critical' ? 'Needs review' : event.severity === 'warning' ? 'Pending' : 'Info'} />,
              <button key="d" className="text-link" onClick={() => setOpenId(openId === event.id ? null : event.id)}>{openId === event.id ? 'Hide' : 'View'}</button>,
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
                <span><Users size={13} /> Actor: {event.actor}</span>
                <span><Tag size={13} /> Target: {event.target}</span>
              </div>
              <span>Full event detail (IP, request context, before/after state) requires a verified audit contract. This sample event shows the intended layout only.</span>
            </div>
          );
        })()}

        <PendingNotice>The audit trail, event retention, and export require a verified backend event contract. Nothing shown here is live.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}
