import { useI18n } from '@/i18n/config';

export function MiniChart({ label }: { label?: string }) {
  const { t } = useI18n();
  const ariaLabel = label ?? t('visuals.activityChart');
  return (
    <div className="mini-chart" aria-label={ariaLabel}>
      <svg viewBox="0 0 180 68" role="img" aria-label={ariaLabel}>
        <defs>
          <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--blue)" stopOpacity=".24" />
            <stop offset="1" stopColor="var(--blue)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M4 52 L24 58 L45 35 L66 43 L87 31 L108 41 L131 22 L153 29 L177 8 L177 68 L4 68 Z" fill="url(#chartFill)" />
        <path d="M4 52 L24 58 L45 35 L66 43 L87 31 L108 41 L131 22 L153 29 L177 8" fill="none" stroke="var(--blue)" strokeWidth="2.2" />
        {[['4', '52'], ['24', '58'], ['45', '35'], ['66', '43'], ['87', '31'], ['108', '41'], ['131', '22'], ['153', '29'], ['177', '8']].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.7" fill="var(--blue)" />
        ))}
      </svg>
    </div>
  );
}

export function BarChart({ label, values = [42, 64, 52, 80, 63, 92, 76, 100] }: { label?: string; values?: number[] }) {
  const { t } = useI18n();
  const ariaLabel = label ?? t('visuals.distributionChart');
  return (
    <div className="bar-chart" aria-label={ariaLabel}>
      {values.map((value, index) => <span key={index} style={{ height: `${value}%` }} />)}
    </div>
  );
}

export function Donut({ segments, centerLabel, centerSub }: { segments: { value: number; color: string }[]; centerLabel: string; centerSub: string }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  let offset = 0;
  const stops = segments.map((segment) => {
    const start = (offset / total) * 100;
    offset += segment.value;
    const end = (offset / total) * 100;
    return `${segment.color} ${start}% ${end}%`;
  }).join(', ');
  return (
    <div className="donut-chart" style={{ background: `conic-gradient(${stops})` }}>
      <div><strong>{centerLabel}</strong><span>{centerSub}</span></div>
    </div>
  );
}
