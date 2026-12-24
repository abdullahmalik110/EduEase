/** Charts drawn on the server as plain HTML and SVG, so there is no chart code to download. */

export type Bar = { key: string; label: string; percent: number };

/** Each bar carries its own label and value, so it reads without colour and works as its own table. */
export function BarList({ bars, label }: { bars: Bar[]; label: string }) {
  return (
    <ul aria-label={label} className="space-y-3">
      {bars.map((b) => (
        <li key={b.key}>
          <div className="flex justify-between gap-2">
            <span>{b.label}</span>
            <span className="font-semibold tabular-nums">{b.percent}%</span>
          </div>
          <div aria-hidden="true" className="mt-1 h-3 rounded-e bg-tint">
            <div className="h-3 rounded-e bg-chart" style={{ width: `${b.percent}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export type Point = { key: string; label: string; percent: number };

const W = 340;
const H = 190;
const PAD = { left: 34, right: 26, top: 24, bottom: 30 };

/** One line from 0 to 100. The full scale keeps a small change from looking like a big one. */
export function TrendLine({ points, label }: { points: Point[]; label: string }) {
  const x = (i: number) =>
    points.length === 1 ? (PAD.left + W - PAD.right) / 2 : PAD.left + (i * (W - PAD.left - PAD.right)) / (points.length - 1);
  const y = (p: number) => PAD.top + ((100 - p) * (H - PAD.top - PAD.bottom)) / 100;
  return (
    // Time runs left to right in both languages, as on printed marksheets.
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}: ${points.map((p) => `${p.label} ${p.percent}%`).join(", ")}`} direction="ltr" className="w-full max-w-lg">
      {[0, 50, 100].map((tick) => (
        <g key={tick}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--color-line)" />
          <text x={PAD.left - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="var(--color-soft)">{tick}</text>
        </g>
      ))}
      <polyline points={points.map((p, i) => `${x(i)},${y(p.percent)}`).join(" ")} fill="none" stroke="var(--color-chart)" strokeWidth="2" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={p.key}>
          <circle cx={x(i)} cy={y(p.percent)} r="5" fill="var(--color-chart)" stroke="var(--color-card)" strokeWidth="2" />
          <text x={x(i)} y={y(p.percent) - 11} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-ink)">{p.percent}%</text>
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--color-soft)">{p.label}</text>
          <circle cx={x(i)} cy={y(p.percent)} r="20" fill="transparent"><title>{`${p.label}: ${p.percent}%`}</title></circle>
        </g>
      ))}
    </svg>
  );
}
