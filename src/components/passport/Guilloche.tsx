/** Fine interlaced lines, like the security print on a real passport page. */
const rosette = (phase: number) => {
  const points = Array.from({ length: 361 }, (_, i) => {
    const t = (i / 360) * Math.PI * 2;
    const r = 104 + 52 * Math.sin(7 * t + phase) + 18 * Math.cos(13 * t - phase * 2);
    return `${(200 + r * Math.cos(t)).toFixed(1)} ${(200 + r * Math.sin(t)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
};
const PATHS = Array.from({ length: 26 }, (_, i) => rosette((i / 26) * Math.PI));

export function Guilloche({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden className={className}>
      <defs>
        <linearGradient id="guilloche" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f8fdc" /><stop offset="0.5" stopColor="var(--color-leaf)" /><stop offset="1" stopColor="#8a7be0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#guilloche)" strokeWidth="0.7">{PATHS.map((d) => <path key={d.slice(0, 24)} d={d} />)}</g>
    </svg>
  );
}
