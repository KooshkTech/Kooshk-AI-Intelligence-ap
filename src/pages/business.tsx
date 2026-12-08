import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  CreditCard,
  Globe,
  KeyRound,
  Link2,
  Plug,
  Receipt,
  Tag,
  Trash2,
  TrendingUp,
  Webhook,
} from 'lucide-react';
import { Panel } from '@/components/panel';
import { ModuleState } from '@/components/module-state';
import { ConfirmDialog, DataTable, FilterBar, PageHeader, PendingNotice, StatusTag } from '@/components/ui';
import { demoApiKeys, demoIntegrations, demoInvoices, demoWebhookDeliveries, demoWebhooks, demoPlanUsage } from '@/data/org';
import { MiniStat } from '@/pages/workspace-intelligence';
import type { PageContext } from '@/pages/registry';

function SaaSDemoStrip({ children }: { children: string }) {
  return <div className="org-demo-strip">{children}</div>;
}

export function PlansUsagePage({ state, actions }: PageContext) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={TrendingUp} eyebrow="SAAS MANAGEMENT" title="Plans & Usage" description="Plan entitlements, usage limits, and consumption against them." />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>Plan and consumption values are demo samples. No metering or billing endpoint is connected.</SaaSDemoStrip>
        <div className="module-stats">
          <MiniStat label="Plan" value={demoPlanUsage.plan} detail={demoPlanUsage.period} icon={Tag} />
          <MiniStat label="Seats" value={`${demoPlanUsage.seats.used} / ${demoPlanUsage.seats.total}`} detail="Sample consumption" icon={Tag} tone="green" />
          <MiniStat label="Queries" value={`${demoPlanUsage.queries.used} / ${demoPlanUsage.queries.total}`} detail="Sample consumption" icon={Tag} tone="orange" />
          <MiniStat label="Storage" value={`${demoPlanUsage.storage.used} / ${demoPlanUsage.storage.total}`} detail="Sample consumption" icon={Tag} tone="blue" />
        </div>
        <div className="technical-panel">
          <div className="technical-header"><div><h3>Usage limits</h3><p>How consumption tracks against plan limits (sample values).</p></div><span className="mode-pill demo">Demo</span></div>
          <div className="org-detail-grid">
            <div><span>Seats</span><div className="score-track"><div className="score-fill good" style={{ width: '70%' }} /></div><small className="session-note">{demoPlanUsage.seats.used} of {demoPlanUsage.seats.total} seats used</small></div>
            <div><span>Queries this period</span><div className="score-track"><div className="score-fill good" style={{ width: '50%' }} /></div><small className="session-note">{demoPlanUsage.queries.used} of {demoPlanUsage.queries.total}</small></div>
            <div><span>Storage</span><div className="score-track"><div className="score-fill fair" style={{ width: '48%' }} /></div><small className="session-note">{demoPlanUsage.storage.used} of {demoPlanUsage.storage.total}</small></div>
          </div>
        </div>
        <PendingNotice>Real usage metering must be performed by the backend. Until a metering contract exists, limits above are samples.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function SubscriptionPage({ state, actions, notify }: PageContext) {
  const [confirmChange, setConfirmChange] = useState(false);
  return (
    <Panel className="page-panel">
      <PageHeader icon={Receipt} eyebrow="SAAS MANAGEMENT" title="Subscription" description="Current plan, status, and planned upgrade/downgrade flow." />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>No billing provider is integrated. The subscription below is a sample, and plan changes cannot be executed.</SaaSDemoStrip>

        <div className="module-stats">
          <MiniStat label="Current plan" value={demoPlanUsage.plan} detail="Sample subscription" icon={Tag} />
          <MiniStat label="Status" value="Active (sample)" detail="Not verified against a billing system" icon={CheckCircle2} tone="green" />
          <MiniStat label="Renewal" value="Jan 01, 2027 (sample)" detail="No billing contract connected" icon={Receipt} tone="orange" />
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>Plan options</h3><p>Planned upgrade/downgrade interface. No prices are shown because none are known — pricing comes from a billing contract, not assumptions.</p></div></div>
          <div className="deployment-cards" style={{ margin: '4px 18px 12px' }}>
            <div className="deployment-card"><Tag size={18} /><strong>Starter</strong><span>Smaller teams. Limits shown once billing is connected.</span></div>
            <div className="deployment-card selected"><Tag size={18} /><strong>Enterprise (current, sample)</strong><span>Full platform. Limits shown once billing is connected.</span></div>
          </div>
          <button className="secondary-button" style={{ margin: '0 18px 14px' }} onClick={() => setConfirmChange(true)}>Change plan</button>
        </div>

        <PendingNotice>Subscriptions, renewals, trials, and plan changes require a verified backend billing contract. Nothing here takes payment or commits to a plan.</PendingNotice>
      </ModuleState>
      {confirmChange && (
        <ConfirmDialog
          title="Plan changes are unavailable"
          body="No billing provider is connected, so this dialog cannot change your plan. In the finished flow it would summarize the change, proration, and billing date before asking for confirmation."
          confirmLabel="Understood"
          onConfirm={() => { setConfirmChange(false); notify('Nothing was changed — billing is not connected yet'); }}
          onCancel={() => setConfirmChange(false)}
        />
      )}
    </Panel>
  );
}

export function BillingPage({ state, actions }: PageContext) {
  return (
    <Panel className="page-panel">
      <PageHeader icon={CreditCard} eyebrow="SAAS MANAGEMENT" title="Billing" description="Billing history and invoice presentation." />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>Invoices below are sample documents. No payment information is handled or stored in this frontend, and no invoice can be downloaded.</SaaSDemoStrip>
        <DataTable
          columns={['Invoice', 'Period', 'Amount', 'Status', 'Download']}
          rows={demoInvoices.map((invoice) => ({
            key: invoice.id,
            cells: [
              <strong key="n">{invoice.id}</strong>,
              invoice.period,
              invoice.amount,
              <StatusTag key="s" status={invoice.status === 'Paid' ? 'Paid' : 'Pending'} />,
              <span key="d" className="not-instrumented">Unavailable</span>,
            ],
          }))}
        />
        <PendingNotice>Invoices, payment methods, and billing history require a verified backend billing contract. Payment card details are never entered or stored in this frontend.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function IntegrationsPage({ state, actions }: PageContext) {
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoIntegrations
    .filter((integration) => `${integration.name} ${integration.description}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Plug} eyebrow="SAAS MANAGEMENT" title="Integrations" description="Directory of planned integrations, their status, and configuration surface." />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>Every integration below is unavailable: no integration service is connected, so none can be installed, configured, or activated from this frontend.</SaaSDemoStrip>
        <FilterBar value={filter} onChange={setFilter} placeholder="Search integrations" />
        <DataTable
          columns={['Integration', 'Description', 'Category', 'Status', 'Config']}
          rows={filtered.map((integration) => ({
            key: integration.id,
            cells: [
              <div className="table-document" key="n"><div className="file-icon"><Plug size={15} /></div><div><strong>{integration.name}</strong></div></div>,
              integration.description,
              integration.category,
              <StatusTag key="s" status="Open" />,
              <button key="c" className="text-link" onClick={() => setOpenId(openId === integration.id ? null : integration.id)}>{openId === integration.id ? 'Hide' : 'View'}</button>,
            ],
          }))}
        />
        {openId && (() => {
          const integration = filtered.find((item) => item.id === openId);
          if (!integration) return null;
          return (
            <div className="collection-detail">
              <div className="execution-detail-head"><strong>{integration.name}</strong><span className="not-instrumented">Not connected</span></div>
              <span>{integration.description}</span>
              <div className="collection-detail-meta">
                <span><Globe size={13} /> Category: {integration.category}</span>
                <span><Activity size={13} /> Activity: none recorded (not connected)</span>
              </div>
              <span>Configuration fields (workspace mapping, channels, credentials) will appear here once the integration service exists. No credentials are ever requested or stored in the browser.</span>
            </div>
          );
        })()}
        <PendingNotice>Integration installation, configuration, and activity tracking require verified backend contracts. Nothing is connected from the frontend.</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function ApiKeysPage({ state, actions, notify }: PageContext) {
  const [label, setLabel] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const revokeKey = demoApiKeys.find((key) => key.id === revokeId) ?? null;
  return (
    <Panel className="page-panel">
      <PageHeader icon={KeyRound} eyebrow="SAAS MANAGEMENT" title="API Keys" description="Key management interface. No real secret is ever created, displayed, or stored here." action="Create key" onAction={() => { setLabel(''); setCreateOpen(true); }} />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>Keys below are sample rows with masked prefixes only. The frontend never generates, displays, or stores secret values — real key material would be shown once by the backend at creation time and never again.</SaaSDemoStrip>
        <DataTable
          columns={['Label', 'Key', 'Created', 'Last used', 'Status', 'Revoke']}
          rows={demoApiKeys.map((key) => ({
            key: key.id,
            cells: [
              <div className="table-document" key="l"><div className="file-icon"><KeyRound size={15} /></div><div><strong>{key.label}</strong></div></div>,
              <code key="k">{key.prefix}••••••••</code>,
              key.created,
              key.lastUsed,
              <StatusTag key="s" status={key.status} />,
              <button key="r" className="text-link" onClick={() => setRevokeId(key.id)}>Revoke</button>,
            ],
          }))}
        />
        <div className="technical-panel">
          <div className="technical-header"><div><h3>Key handling rules</h3><p>How secrets are treated in this product.</p></div></div>
          <div className="inspection-steps">
            <div><KeyRound size={15} /> Secret values are never rendered in any table or dialog — only masked prefixes appear after creation.</div>
            <div><Trash2 size={15} /> Revocation asks for confirmation and, once connected, is executed by the backend; the frontend cannot revoke by itself.</div>
            <div><Globe size={15} /> Nothing is stored in browser storage: no secret, no token, no key material.</div>
          </div>
        </div>
        <PendingNotice>Key creation, rotation, permission scoping, and revocation require a verified backend contract. Buttons above explain this instead of producing fake keys.</PendingNotice>
      </ModuleState>

      {createOpen && (
        <ConfirmDialog
          title="Key creation is unavailable"
          body={label.trim() ? `No backend key service is connected, so no key can be generated for "${label.trim()}". In the finished flow the secret would be shown exactly once here.` : 'Enter a label first — in the finished flow, the new key\u2019s secret would be shown exactly once after creation.'}
          confirmLabel="Understood"
          onConfirm={() => { setCreateOpen(false); notify('No key was created — key management is not connected yet'); }}
          onCancel={() => setCreateOpen(false)}
        />
      )}
      {revokeKey && (
        <ConfirmDialog
          title={`Revoke "${revokeKey.label}"?`}
          body="Revocation requires a verified backend contract, so nothing will actually be revoked. In the finished flow this would permanently disable the key for all systems using it."
          confirmLabel="Confirm revocation (inactive)"
          onConfirm={() => { setRevokeId(null); notify(`Revocation for "${revokeKey.label}" was not executed — key management is not connected yet`); }}
          onCancel={() => setRevokeId(null)}
        />
      )}
    </Panel>
  );
}

export function WebhooksPage({ state, actions, notify }: PageContext) {
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState('query.completed');  const filtered = demoWebhooks.filter((webhook) => `${webhook.url} ${webhook.events}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Webhook} eyebrow="SAAS MANAGEMENT" title="Webhooks" description="Endpoint directory, event subscriptions, and delivery history. No event has ever been delivered." action="Add webhook" onAction={() => { setUrl(''); setFormOpen(true); }} />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>Webhooks below are sample endpoints. No delivery has occurred and none can be triggered: registration and delivery require a verified backend contract.</SaaSDemoStrip>
        <FilterBar value={filter} onChange={setFilter} placeholder="Search endpoints" />
        <DataTable
          columns={['Endpoint', 'Events', 'Status', 'Last delivery', 'Details']}
          rows={filtered.map((webhook) => ({
            key: webhook.id,
            cells: [<code key="u">{webhook.url}</code>, webhook.events, <StatusTag key="s" status={webhook.status} />, webhook.lastDelivery,
              <button key="d" className="text-link" onClick={() => setOpenId(openId === webhook.id ? null : webhook.id)}>{openId === webhook.id ? 'Hide' : 'View'}</button>],
          }))}
        />
        {openId && (() => {
          const webhook = filtered.find((item) => item.id === openId);
          if (!webhook) return null;
          return (
            <div className="collection-detail">
              <div className="execution-detail-head"><strong>{webhook.url}</strong><StatusTag status={webhook.status} /></div>
              <div className="collection-detail-meta">
                <span><Link2 size={13} /> Subscribed: {webhook.events}</span>
                <span><Activity size={13} /> Last delivery: {webhook.lastDelivery} (sample)</span>
              </div>
              <div className="technical-panel" style={{ margin: 0, padding: '10px 0 0' }}>
                <div className="technical-header" style={{ padding: '0 0 8px' }}><div><h3 style={{ fontSize: 11 }}>Delivery history</h3><p>Delivery attempts, response codes, and retry state appear here once a webhook contract exists.</p></div></div>
                <DataTable
                  columns={['Event', 'Response', 'Attempts', 'Outcome']}
                  rows={demoWebhookDeliveries.map((delivery) => ({
                    key: delivery.id,
                    cells: [delivery.event, delivery.response, delivery.attempts, <StatusTag key="o" status={delivery.outcome} />],
                  }))}
                />
                <span className="table-footnote">Sample delivery rows — no real event was sent to any endpoint.</span>
              </div>
            </div>
          );
        })()}
        <PendingNotice>Webhook registration, event delivery, retries, and signed payloads require a verified backend contract. Nothing above pretends a delivery happened.</PendingNotice>
      </ModuleState>

      {formOpen && (
        <ConfirmDialog
          title="Webhook creation is unavailable"
          body={url.trim() ? `No webhook service is connected, so ${url.trim()} cannot be registered for "${events}". In the finished flow this form would also collect a signing secret, which the backend generates — never the browser.` : 'Enter an endpoint URL first. In the finished flow the backend generates the signing secret; the browser never creates one.'}
          confirmLabel="Understood"
          onConfirm={() => { setFormOpen(false); setEvents('query.completed'); notify('No webhook was registered — the webhook service is not connected yet'); }}
          onCancel={() => setFormOpen(false)}
        />
      )}
    </Panel>
  );
}
