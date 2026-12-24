export const DAY = 86_400_000;
export const HOUR = 3_600_000;

const number = new Intl.NumberFormat("en-PK");
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

export const formatNumber = (n: number) => number.format(n);
export const formatPkr = (n: number) => `PKR ${number.format(n)}`;
export const formatDate = (at: number) => date.format(at);
export const formatTime = (at: number) => time.format(at);

export function formatAgo(at: number, now: number) {
  const gap = Math.max(0, now - at);
  if (gap < 60_000) return "Just now";
  if (gap < HOUR) return `${Math.floor(gap / 60_000)} min ago`;
  if (gap < DAY) return `${Math.floor(gap / HOUR)} h ago`;
  const days = Math.floor(gap / DAY);
  return days < 7 ? `${days} ${days === 1 ? "day" : "days"} ago` : formatDate(at);
}

export function formatCountdown(ms: number) {
  const abs = Math.abs(ms);
  const days = Math.floor(abs / DAY);
  const h = Math.floor((abs % DAY) / HOUR);
  const m = Math.floor((abs % HOUR) / 60_000);
  const s = Math.floor((abs % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return days > 0 ? `${days}d ${pad(h)}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function ageAt(dateOfBirth: number, now: number) {
  const born = new Date(dateOfBirth);
  const today = new Date(now);
  const before =
    today.getMonth() < born.getMonth() ||
    (today.getMonth() === born.getMonth() && today.getDate() < born.getDate());
  return today.getFullYear() - born.getFullYear() - (before ? 1 : 0);
}

export function yearsBefore(now: number, years: number, months: number) {
  const d = new Date(now);
  d.setFullYear(d.getFullYear() - years, d.getMonth() - months, 12);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function eighteenthBirthday(dateOfBirth: number) {
  const d = new Date(dateOfBirth);
  d.setFullYear(d.getFullYear() + 18);
  return d.getTime();
}

/** 3520248192031 → 35202-4819203-1 */
export const formatNationalId = (id: string) => `${id.slice(0, 5)}-${id.slice(5, 12)}-${id.slice(12)}`;
export const maskName = (name: string) =>
  name.split(" ").map((part, i) => (i === 0 ? `${part[0]}•••••` : `${part[0]}.`)).join(" ");
