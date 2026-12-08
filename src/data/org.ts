export type Role = 'org_owner' | 'org_admin' | 'member' | 'viewer';

export type Member = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'Active' | 'Pending';
  lastActive: string;
};

export type Team = {
  id: string;
  name: string;
  description: string;
  members: number;
  role: Role;
};

export type Collection = {
  id: string;
  name: string;
  description: string;
  documents: number;
  updated: string;
};

export type AuditEvent = {
  id: string;
  time: string;
  actor: string;
  action: string;
  target: string;
  severity: 'info' | 'warning' | 'critical';
};

export type Invitation = {
  id: string;
  email: string;
  role: Role;
  status: 'Pending' | 'Accepted' | 'Expired';
  sent: string;
  expires: string;
  expired: boolean;
};

export type ApiKey = {
  id: string;
  label: string;
  prefix: string;
  created: string;
  lastUsed: string;
  status: 'Active' | 'Rotating';
};

export type Webhook = {
  id: string;
  url: string;
  events: string;
  status: 'Active' | 'Paused';
  lastDelivery: string;
};

export const demoMembers: Member[] = [
  { id: 'm1', name: 'John Doe', email: 'john@kooshk.ai', role: 'org_owner', status: 'Active', lastActive: '2 min ago' },
  { id: 'm2', name: 'Maya Chen', email: 'maya@kooshk.ai', role: 'org_admin', status: 'Active', lastActive: '18 min ago' },
  { id: 'm3', name: 'Jordan Lee', email: 'jordan@kooshk.ai', role: 'member', status: 'Active', lastActive: '1 hr ago' },
  { id: 'm4', name: 'Sara Ahmed', email: 'sara@partner.io', role: 'viewer', status: 'Pending', lastActive: 'Never' },
];

export const demoTeams: Team[] = [
  { id: 't1', name: 'Platform Operations', description: 'Runs infrastructure and incident response', members: 12, role: 'member' },
  { id: 't2', name: 'Security & Compliance', description: 'Owns policies and audit review', members: 6, role: 'org_admin' },
  { id: 't3', name: 'Data Analytics', description: 'Consumes approved SQL insights', members: 9, role: 'member' },
];

export const demoCollections: Collection[] = [
  { id: 'c1', name: 'Incident Response', description: 'Runbooks and postmortems', documents: 48, updated: 'Today' },
  { id: 'c2', name: 'Engineering Standards', description: 'Handbooks and architecture decisions', documents: 132, updated: 'Yesterday' },
  { id: 'c3', name: 'Customer Policies', description: 'Data protection and compliance documents', documents: 27, updated: 'Dec 01' },
];

export const demoAuditEvents: AuditEvent[] = [
  { id: 'a1', time: 'Today 09:41', actor: 'maya@kooshk.ai', action: 'Document indexed', target: 'Incident Response Runbook', severity: 'info' },
  { id: 'a2', time: 'Today 08:55', actor: 'john@kooshk.ai', action: 'Role changed', target: 'jordan@kooshk.ai → member', severity: 'warning' },
  { id: 'a3', time: 'Yesterday 17:02', actor: 'system', action: 'API key rotated', target: 'key ••••4f2a', severity: 'info' },
  { id: 'a4', time: 'Yesterday 11:20', actor: 'unknown', action: 'Failed sign-ins (5)', target: 'admin@kooshk.ai', severity: 'critical' },
];

export const demoApiKeys: ApiKey[] = [
  { id: 'k1', label: 'Production ingest', prefix: 'sk_live_4f2a', created: 'Nov 12, 2026', lastUsed: '12 min ago', status: 'Active' },
  { id: 'k2', label: 'Analytics pipeline', prefix: 'sk_live_9c81', created: 'Oct 03, 2026', lastUsed: '2 hr ago', status: 'Active' },
  { id: 'k3', label: 'Legacy export', prefix: 'sk_live_1b77', created: 'Aug 21, 2026', lastUsed: '34 days ago', status: 'Rotating' },
];

export const demoWebhooks: Webhook[] = [
  { id: 'w1', url: 'https://hooks.acme.io/kooshk', events: 'document.indexed, query.completed', status: 'Active', lastDelivery: '9 min ago' },
  { id: 'w2', url: 'https://ops.internal/kooshk-alerts', events: 'approval.requested', status: 'Paused', lastDelivery: '6 days ago' },
];

export const roleLabels: Record<Role, string> = {
  org_owner: 'Owner',
  org_admin: 'Admin',
  member: 'Member',
  viewer: 'Viewer',
};

export const roleDescriptions: Record<Role, string> = {
  org_owner: 'Full control of the organization, including billing and deletion (proposed).',
  org_admin: 'Manages members, teams, and approvals; cannot delete the organization (proposed).',
  member: 'Works with knowledge and asks questions; SQL approvals require elevated roles (proposed).',
  viewer: 'Read-only access to knowledge and dashboards (proposed).',
};

export const demoInvitations: Invitation[] = [
  { id: 'inv-101', email: 'dana@partner.io', role: 'member', status: 'Pending', sent: 'Today, 08:30', expires: 'In 6 days', expired: false },
  { id: 'inv-100', email: 'alex@kooshk.ai', role: 'org_admin', status: 'Accepted', sent: 'Dec 04, 2026', expires: 'Accepted Dec 05', expired: false },
  { id: 'inv-099', email: 'sam@contractor.dev', role: 'viewer', status: 'Expired', sent: 'Nov 20, 2026', expires: 'Expired Nov 27', expired: true },
];

export const demoPlanUsage = {
  plan: 'Enterprise (demo)',
  seats: { used: 42, total: 60 },
  queries: { used: '12,480', total: '25,000' },
  storage: { used: '48 GB', total: '100 GB' },
  period: 'Current billing period (sample)',
};

export type Integration = {
  id: string;
  name: string;
  description: string;
  category: string;
};

export const demoIntegrations: Integration[] = [
  { id: 'slack', name: 'Slack', description: 'Route copilot answers and approval requests into channels', category: 'Collaboration' },
  { id: 'teams', name: 'Microsoft Teams', description: 'Deliver approval notifications inside Teams', category: 'Collaboration' },
  { id: 'sso-saml', name: 'SAML SSO', description: 'Single sign-on for the whole organization', category: 'Identity' },
  { id: 'scim', name: 'SCIM provisioning', description: 'Automated member lifecycle from your identity provider', category: 'Identity' },
];

export type WebhookDelivery = {
  id: string;
  event: string;
  response: string;
  attempts: string;
  outcome: 'Delivered' | 'Retrying' | 'Failed';
};

export const demoWebhookDeliveries: WebhookDelivery[] = [
  { id: 'd-311', event: 'document.indexed', response: '200 OK', attempts: '1', outcome: 'Delivered' },
  { id: 'd-310', event: 'query.completed', response: 'timeout', attempts: '3', outcome: 'Failed' },
  { id: 'd-309', event: 'approval.requested', response: '202 Accepted', attempts: '2', outcome: 'Delivered' },
];

export type Invoice = {
  id: string;
  period: string;
  amount: string;
  status: 'Paid' | 'Pending';
};

export const demoInvoices: Invoice[] = [
  { id: 'INV-2026-012', period: 'December 2026 (sample)', amount: '$0.00', status: 'Pending' },
  { id: 'INV-2026-011', period: 'November 2026 (sample)', amount: '$0.00', status: 'Paid' },
  { id: 'INV-2026-010', period: 'October 2026 (sample)', amount: '$0.00', status: 'Paid' },
];
