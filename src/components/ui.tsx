import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, AlertCircle, CheckCircle2, FileText, Info, KeyRound, LoaderCircle, Search, Server, ShieldAlert, type LucideIcon } from 'lucide-react';
import { useI18n } from '@/i18n/config';
import type { DemoState, Tone } from '@/types';

export type StateActions = { retry: () => void; overview: () => void; demoPreview: () => void };

export function PageHeader({ icon: Icon, eyebrow, title, description, tone = 'blue', action, onAction }: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  tone?: Tone;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="module-header">
      <div className="module-header-copy">
        <div className={`title-icon ${tone}-icon`}><Icon size={19} /></div>
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {action && <button className="primary-button" onClick={onAction}>{action}<ArrowRight size={15} /></button>}
    </div>
  );
}

export function StatePanel({ state, title, message, actions }: { state: DemoState; title?: string; message?: string; actions?: StateActions }) {
  const { t } = useI18n();
  const content: Record<DemoState, { icon: LucideIcon; heading: string; body: string; actionLabel?: string; actionKey?: keyof StateActions }> = {
    ready: { icon: CheckCircle2, heading: title ?? t('state.ready'), body: message ?? t('state.emptyBody') },
    loading: { icon: LoaderCircle, heading: title ?? t('state.loadingTitle'), body: message ?? t('state.loadingBody') },
    empty: { icon: FileText, heading: title ?? t('state.emptyTitle'), body: message ?? t('state.emptyBody') },
    error: { icon: AlertCircle, heading: title ?? t('state.errorTitle'), body: message ?? t('state.errorBody'), actionLabel: t('common.retry'), actionKey: 'retry' },
    unauthorized: { icon: KeyRound, heading: t('state.unauthorizedTitle'), body: t('state.unauthorizedBody') },
    forbidden: { icon: ShieldAlert, heading: title ?? t('state.forbiddenTitle'), body: message ?? t('state.forbiddenBody'), actionLabel: t('common.backToOverview'), actionKey: 'overview' },
    unavailable: { icon: Server, heading: title ?? t('state.unavailableTitle'), body: message ?? t('state.unavailableBody'), actionLabel: t('common.useDemoPreview'), actionKey: 'demoPreview' },
  };
  const current = content[state];
  const Icon = current.icon;
  const actionHandler = current.actionKey ? actions?.[current.actionKey] : undefined;

  return (
    <div className={`state-panel state-${state}`} role={state === 'error' ? 'alert' : 'status'}>
      <div className="state-icon"><Icon size={22} /></div>
      <div className="state-copy"><strong>{current.heading}</strong><span>{current.body}</span></div>
      {current.actionLabel && actionHandler && <button className="secondary-button" onClick={actionHandler}>{current.actionLabel}</button>}
    </div>
  );
}

export function PendingNotice({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="info-strip">
      <Info size={17} />
      <div><strong>{t('state.pendingLabel')}</strong><span>{children}</span></div>
    </div>
  );
}

export function DataTable({ columns, rows, emptyMessage }: {
  columns: string[];
  rows: { key: string; cells: ReactNode[] }[];
  emptyMessage?: string;
}) {
  const { t } = useI18n();
  if (rows.length === 0) return <StatePanel state="empty" title={t('state.noMatchingRecords')} message={emptyMessage ?? t('state.emptyBody')} />;
  return (
    <div className="data-table">
      <div className="table-row table-head" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((column) => <span key={column}>{column}</span>)}
      </div>
      {rows.map((row) => (
        <div key={row.key} className="table-row" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
          {row.cells.map((cell, index) => <span key={index}>{cell}</span>)}
        </div>
      ))}
    </div>
  );
}

export function FilterBar({ value, onChange, placeholder, children }: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  const effectivePlaceholder = placeholder ?? t('common.searchPlaceholder');
  return (
    <div className="table-toolbar">
      <div className="search-field">
        <Search size={16} />
        <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={effectivePlaceholder} aria-label={effectivePlaceholder} />
      </div>
      {children}
    </div>
  );
}

const STATUS_KEY_MAP: Record<string, string> = {
  Indexed: 'status.indexed',
  Active: 'status.active',
  Complete: 'status.complete',
  Paid: 'status.paid',
  'Needs review': 'status.needsReview',
  Pending: 'status.pending',
  Trial: 'status.trial',
  Rotating: 'status.rotating',
  Open: 'status.open',
  Info: 'status.info',
  Warning: 'status.warning',
  Critical: 'status.critical',
  Processing: 'status.processing',
  Resolved: 'status.resolved',
  Monitoring: 'status.monitoring',
  Paused: 'status.paused',
  Accepted: 'status.accepted',
  Expired: 'status.expired',
  Delivered: 'status.delivered',
  Failed: 'status.failed',
  Retrying: 'status.retrying',
  Running: 'status.running',
};

export function StatusTag({ status }: { status: string }) {
  const { t } = useI18n();
  const tone = status === 'Indexed' || status === 'Active' || status === 'Complete' || status === 'Paid' || status === 'Resolved' || status === 'Delivered' || status === 'Accepted' ? 'success'
    : status === 'Needs review' || status === 'Pending' || status === 'Trial' || status === 'Rotating' || status === 'Monitoring' || status === 'Retrying' ? 'warning'
    : status === 'Open' || status === 'Info' || status === 'Processing' || status === 'Running' ? 'info' : 'muted';
  const labelKey = STATUS_KEY_MAP[status];
  return <span className={`status-tag ${tone}`}>{labelKey ? t(labelKey) : status}</span>;
}

export function Avatar({ name, className = '' }: { name: string; className?: string }) {
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  return <div className={`avatar ${className}`}>{initials}</div>;
}

export function ConfirmDialog({ title, body, confirmLabel, onConfirm, onCancel }: {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);
  return (
    <div className="dialog-overlay" onClick={onCancel} role="presentation">
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <strong>{title}</strong>
        <p>{body}</p>
        <div className="dialog-actions">
          <button ref={cancelRef} className="secondary-button" onClick={onCancel}>{t('common.cancel')}</button>
          <button className="primary-button" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export function CopyField({ label, value, masked = false }: { label: string; value: string; masked?: boolean }) {
  const { t } = useI18n();
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const display = masked && !revealed ? '••••••••••••••••' : value;
  return (
    <div className="copy-field">
      <span>{label}</span>
      <code>{display}</code>
      <div className="copy-field-actions">
        {masked && <button className="text-link" onClick={() => setRevealed(!revealed)}>{revealed ? t('common.hide') : t('common.reveal')}</button>}
        <button
          className="text-link"
          onClick={() => {
            if (masked && !revealed) return;
            navigator.clipboard?.writeText(value).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }).catch(() => {});
          }}
        >
          {copied ? t('common.copied') : t('common.copy')}
        </button>
      </div>
    </div>
  );
}
