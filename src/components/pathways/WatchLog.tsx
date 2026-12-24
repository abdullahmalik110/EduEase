import { ShieldCheck } from "lucide-react";
import type { WatchEvent } from "@/lib/types";
import { WATCH_TEXT, warnings } from "@/lib/watch";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function WatchLog({ events }: { events: WatchEvent[] }) {
  if (!events.length) return <p className="mt-3 flex items-center gap-2 text-[15px] font-semibold text-leaf-deep"><ShieldCheck size={18} aria-hidden /> No warnings</p>;
  return (
    <div className="mt-3">
      <p className="text-sm font-bold">{warnings(events)} {warnings(events) === 1 ? "warning" : "warnings"}</p>
      <ul className="mt-1 grid gap-1 text-[15px]">{events.map((e, i) => <li key={i} className="flex gap-3"><span className="w-10 font-mono text-sm text-soft">{clock(e.second)}</span><span>{WATCH_TEXT[e.kind].log}{e.weight === 0.5 && <span className="text-soft"> (half)</span>}</span></li>)}</ul>
    </div>
  );
}
