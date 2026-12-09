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
import { useI18n } from '@/i18n/config';
import type { PageContext } from '@/pages/registry';

function SaaSDemoStrip({ children }: { children: string }) {
  return <div className="org-demo-strip">{children}</div>;
}

export function PlansUsagePage({ state, actions }: PageContext) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={TrendingUp} eyebrow={t('section.saas').toUpperCase()} title={t('nav.plansUsage')} description={t('plans.desc')} />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>{t('plans.demoStrip')}</SaaSDemoStrip>
        <div className="module-stats">
          <MiniStat label={t('plans.plan')} value={demoPlanUsage.plan} detail={demoPlanUsage.period} icon={Tag} />
          <MiniStat label={t('plans.seats')} value={`${demoPlanUsage.seats.used} / ${demoPlanUsage.seats.total}`} detail={t('plans.sampleConsumption')} icon={Tag} tone="green" />
          <MiniStat label={t('plans.queries')} value={`${demoPlanUsage.queries.used} / ${demoPlanUsage.queries.total}`} detail={t('plans.sampleConsumption')} icon={Tag} tone="orange" />
          <MiniStat label={t('plans.storage')} value={`${demoPlanUsage.storage.used} / ${demoPlanUsage.storage.total}`} detail={t('plans.sampleConsumption')} icon={Tag} tone="blue" />
        </div>
        <div className="technical-panel">
          <div className="technical-header"><div><h3>{t('plans.limitsTitle')}</h3><p>{t('plans.limitsDesc')}</p></div><span className="mode-pill demo">{t('common.demo')}</span></div>
          <div className="org-detail-grid">
            <div><span>{t('plans.seats')}</span><div className="score-track"><div className="score-fill good" style={{ width: '70%' }} /></div><small className="session-note">{t('plans.seatsUsed', { used: demoPlanUsage.seats.used, total: demoPlanUsage.seats.total })}</small></div>
            <div><span>{t('plans.queriesThisPeriod')}</span><div className="score-track"><div className="score-fill good" style={{ width: '50%' }} /></div><small className="session-note">{t('plans.ofTotal', { used: demoPlanUsage.queries.used, total: demoPlanUsage.queries.total })}</small></div>
            <div><span>{t('plans.storage')}</span><div className="score-track"><div className="score-fill fair" style={{ width: '48%' }} /></div><small className="session-note">{t('plans.ofTotal', { used: demoPlanUsage.storage.used, total: demoPlanUsage.storage.total })}</small></div>
          </div>
        </div>
        <PendingNotice>{t('plans.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function SubscriptionPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [confirmChange, setConfirmChange] = useState(false);
  return (
    <Panel className="page-panel">
      <PageHeader icon={Receipt} eyebrow={t('section.saas').toUpperCase()} title={t('nav.subscription')} description={t('sub.desc')} />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>{t('sub.demoStrip')}</SaaSDemoStrip>

        <div className="module-stats">
          <MiniStat label={t('sub.currentPlan')} value={demoPlanUsage.plan} detail={t('sub.sampleSub')} icon={Tag} />
          <MiniStat label={t('sub.status')} value={t('sub.activeSample')} detail={t('sub.notVerifiedBilling')} icon={CheckCircle2} tone="green" />
          <MiniStat label={t('sub.renewal')} value={t('sub.renewalSample')} detail={t('sub.noBillingContract')} icon={Receipt} tone="orange" />
        </div>

        <div className="technical-panel">
          <div className="technical-header"><div><h3>{t('sub.optionsTitle')}</h3><p>{t('sub.optionsDesc')}</p></div></div>
          <div className="deployment-cards" style={{ margin: '4px 18px 12px' }}>
            <div className="deployment-card"><Tag size={18} /><strong>{t('sub.starter')}</strong><span>{t('sub.starterDesc')}</span></div>
            <div className="deployment-card selected"><Tag size={18} /><strong>{t('sub.enterprise')}</strong><span>{t('sub.enterpriseDesc')}</span></div>
          </div>
          <button className="secondary-button" style={{ margin: '0 18px 14px' }} onClick={() => setConfirmChange(true)}>{t('sub.changePlan')}</button>
        </div>

        <PendingNotice>{t('sub.pending')}</PendingNotice>
      </ModuleState>
      {confirmChange && (
        <ConfirmDialog
          title={t('sub.dialogTitle')}
          body={t('sub.dialogBody')}
          confirmLabel={t('common.understood')}
          onConfirm={() => { setConfirmChange(false); notify(t('sub.dialogToast')); }}
          onCancel={() => setConfirmChange(false)}
        />
      )}
    </Panel>
  );
}

export function BillingPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  return (
    <Panel className="page-panel">
      <PageHeader icon={CreditCard} eyebrow={t('section.saas').toUpperCase()} title={t('nav.billing')} description={t('billing.desc')} />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>{t('billing.demoStrip')}</SaaSDemoStrip>
        <DataTable
          columns={[t('billing.colInvoice'), t('billing.colPeriod'), t('billing.colAmount'), t('billing.colStatus'), t('billing.colDownload')]}
          rows={demoInvoices.map((invoice) => ({
            key: invoice.id,
            cells: [
              <strong key="n">{invoice.id}</strong>,
              invoice.period,
              invoice.amount,
              <StatusTag key="s" status={invoice.status === 'Paid' ? 'Paid' : 'Pending'} />,
              <span key="d" className="not-instrumented">{t('common.unavailable')}</span>,
            ],
          }))}
        />
        <PendingNotice>{t('billing.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function IntegrationsPage({ state, actions }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = demoIntegrations
    .filter((integration) => `${integration.name} ${integration.description}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Plug} eyebrow={t('section.saas').toUpperCase()} title={t('nav.integrations')} description={t('integrations.desc')} />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>{t('integrations.demoStrip')}</SaaSDemoStrip>
        <FilterBar value={filter} onChange={setFilter} placeholder={t('integrations.searchPlaceholder')} />
        <DataTable
          columns={[t('integrations.colIntegration'), t('integrations.colDescription'), t('integrations.colCategory'), t('integrations.colStatus'), t('integrations.colConfig')]}
          rows={filtered.map((integration) => ({
            key: integration.id,
            cells: [
              <div className="table-document" key="n"><div className="file-icon"><Plug size={15} /></div><div><strong>{integration.name}</strong></div></div>,
              integration.description,
              integration.category,
              <StatusTag key="s" status="Open" />,
              <button key="c" className="text-link" onClick={() => setOpenId(openId === integration.id ? null : integration.id)}>{openId === integration.id ? t('common.hide') : t('common.view')}</button>,
            ],
          }))}
        />
        {openId && (() => {
          const integration = filtered.find((item) => item.id === openId);
          if (!integration) return null;
          return (
            <div className="collection-detail">
              <div className="execution-detail-head"><strong>{integration.name}</strong><span className="not-instrumented">{t('common.notConnected')}</span></div>
              <span>{integration.description}</span>
              <div className="collection-detail-meta">
                <span><Globe size={13} /> {t('integrations.categoryMeta', { value: integration.category })}</span>
                <span><Activity size={13} /> {t('integrations.activityMeta')}</span>
              </div>
              <span>{t('integrations.detailNote')}</span>
            </div>
          );
        })()}
        <PendingNotice>{t('integrations.pending')}</PendingNotice>
      </ModuleState>
    </Panel>
  );
}

export function ApiKeysPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [label, setLabel] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const revokeKey = demoApiKeys.find((key) => key.id === revokeId) ?? null;
  return (
    <Panel className="page-panel">
      <PageHeader icon={KeyRound} eyebrow={t('section.saas').toUpperCase()} title={t('nav.apiKeys')} description={t('apikeys.desc')} action={t('apikeys.createAction')} onAction={() => { setLabel(''); setCreateOpen(true); }} />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>{t('apikeys.demoStrip')}</SaaSDemoStrip>
        <DataTable
          columns={[t('apikeys.colLabel'), t('apikeys.colKey'), t('apikeys.colCreated'), t('apikeys.colLastUsed'), t('apikeys.colStatus'), t('apikeys.colRevoke')]}
          rows={demoApiKeys.map((key) => ({
            key: key.id,
            cells: [
              <div className="table-document" key="l"><div className="file-icon"><KeyRound size={15} /></div><div><strong>{key.label}</strong></div></div>,
              <code key="k">{key.prefix}••••••••</code>,
              key.created,
              key.lastUsed,
              <StatusTag key="s" status={key.status} />,
              <button key="r" className="text-link" onClick={() => setRevokeId(key.id)}>{t('apikeys.revoke')}</button>,
            ],
          }))}
        />
        <div className="technical-panel">
          <div className="technical-header"><div><h3>{t('apikeys.rulesTitle')}</h3><p>{t('apikeys.rulesDesc')}</p></div></div>
          <div className="inspection-steps">
            <div><KeyRound size={15} /> {t('apikeys.rule1')}</div>
            <div><Trash2 size={15} /> {t('apikeys.rule2')}</div>
            <div><Globe size={15} /> {t('apikeys.rule3')}</div>
          </div>
        </div>
        <PendingNotice>{t('apikeys.pending')}</PendingNotice>
      </ModuleState>

      {createOpen && (
        <ConfirmDialog
          title={t('apikeys.createDialogTitle')}
          body={label.trim() ? t('apikeys.createDialogBodyLabel', { label: label.trim() }) : t('apikeys.createDialogBodyEmpty')}
          confirmLabel={t('common.understood')}
          onConfirm={() => { setCreateOpen(false); notify(t('apikeys.createToast')); }}
          onCancel={() => setCreateOpen(false)}
        />
      )}
      {revokeKey && (
        <ConfirmDialog
          title={t('apikeys.revokeDialogTitle', { label: revokeKey.label })}
          body={t('apikeys.revokeDialogBody')}
          confirmLabel={t('apikeys.revokeConfirm')}
          onConfirm={() => { setRevokeId(null); notify(t('apikeys.revokeToast', { label: revokeKey.label })); }}
          onCancel={() => setRevokeId(null)}
        />
      )}
    </Panel>
  );
}

export function WebhooksPage({ state, actions, notify }: PageContext) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState('query.completed');
  const filtered = demoWebhooks.filter((webhook) => `${webhook.url} ${webhook.events}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Panel className="page-panel">
      <PageHeader icon={Webhook} eyebrow={t('section.saas').toUpperCase()} title={t('nav.webhooks')} description={t('webhooks.desc')} action={t('webhooks.addAction')} onAction={() => { setUrl(''); setFormOpen(true); }} />
      <ModuleState state={state} actions={actions}>
        <SaaSDemoStrip>{t('webhooks.demoStrip')}</SaaSDemoStrip>
        <FilterBar value={filter} onChange={setFilter} placeholder={t('webhooks.searchPlaceholder')} />
        <DataTable
          columns={[t('webhooks.colEndpoint'), t('webhooks.colEvents'), t('webhooks.colStatus'), t('webhooks.colLastDelivery'), t('webhooks.colDetails')]}
          rows={filtered.map((webhook) => ({
            key: webhook.id,
            cells: [
              <code key="u">{webhook.url}</code>,
              webhook.events,
              <StatusTag key="s" status={webhook.status} />,
              webhook.lastDelivery,
              <button key="d" className="text-link" onClick={() => setOpenId(openId === webhook.id ? null : webhook.id)}>{openId === webhook.id ? t('common.hide') : t('common.view')}</button>,
            ],
          }))}
        />
        {openId && (() => {
          const webhook = filtered.find((item) => item.id === openId);
          if (!webhook) return null;
          return (
            <div className="collection-detail">
              <div className="execution-detail-head"><strong>{webhook.url}</strong><StatusTag status={webhook.status} /></div>
              <div className="collection-detail-meta">
                <span><Link2 size={13} /> {t('webhooks.subscribedMeta', { events: webhook.events })}</span>
                <span><Activity size={13} /> {t('webhooks.lastDeliveryMeta', { value: webhook.lastDelivery })}</span>
              </div>
              <div className="technical-panel" style={{ margin: 0, padding: '10px 0 0' }}>
                <div className="technical-header" style={{ padding: '0 0 8px' }}><div><h3 style={{ fontSize: 11 }}>{t('webhooks.historyTitle')}</h3><p>{t('webhooks.historyDesc')}</p></div></div>
                <DataTable
                  columns={[t('webhooks.colEvent'), t('webhooks.colResponse'), t('webhooks.colAttempts'), t('webhooks.colOutcome')]}
                  rows={demoWebhookDeliveries.map((delivery) => ({
                    key: delivery.id,
                    cells: [delivery.event, delivery.response, delivery.attempts, <StatusTag key="o" status={delivery.outcome} />],
                  }))}
                />
                <span className="table-footnote">{t('webhooks.historyFootnote')}</span>
              </div>
            </div>
          );
        })()}
        <PendingNotice>{t('webhooks.pending')}</PendingNotice>
      </ModuleState>

      {formOpen && (
        <ConfirmDialog
          title={t('webhooks.dialogTitle')}
          body={url.trim() ? t('webhooks.dialogBodyUrl', { url: url.trim(), events }) : t('webhooks.dialogBodyEmpty')}
          confirmLabel={t('common.understood')}
          onConfirm={() => { setFormOpen(false); setEvents('query.completed'); notify(t('webhooks.dialogToast')); }}
          onCancel={() => setFormOpen(false)}
        />
      )}
    </Panel>
  );
}
