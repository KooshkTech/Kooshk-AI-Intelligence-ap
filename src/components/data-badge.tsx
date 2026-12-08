import type { ApiMode } from '@/lib/api';

export function DataModeBadge({ mode, label }: { mode: ApiMode; label: string }) {
  if (mode === 'production') {
    return <span className="data-badge production"><span /> {label}</span>;
  }
  return <span className="data-badge demo"><span /> {label}</span>;
}
