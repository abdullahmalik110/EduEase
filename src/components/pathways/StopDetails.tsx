"use client";

import { ArrowRight, Ban, ExternalLink } from "lucide-react";
import { CLOSED, ROUTES, RULES_CHECKED, stopById } from "@/data/careers";
import { formatNumber } from "@/lib/format";
import type { CareerRoute, RuleSource } from "@/lib/types";
import { Bar } from "../ui/Bar";
import { Pill, type PillTone } from "../ui/Pill";

const HOW: Record<CareerRoute["how"], { label: string; tone: PillTone }> = {
  direct: { label: "Straight on", tone: "leaf" }, test: { label: "After a test", tone: "sky" }, switch: { label: "Extra step", tone: "iris" },
};

function Source({ source }: { source: RuleSource }) {
  return (
    <a href={source.url} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex min-h-8 items-start gap-1.5 text-sm font-semibold text-leaf underline-offset-4 hover:underline">
      <ExternalLink size={14} className="mt-0.5 shrink-0" aria-hidden /><span>{source.label}{source.kind === "news" && <span className="font-normal text-soft"> (press report)</span>}</span>
    </a>
  );
}

interface Props { id: string; earned: number; onOpen: (id: string) => void }

export function StopDetails({ id, earned, onOpen }: Props) {
  const stop = stopById(id);
  const ways = ROUTES.filter((r) => r.to === id);
  // Several groups often share one rule, so it is written once.
  const rules = ways.reduce<CareerRoute[][]>((groups, r) => {
    const same = groups.find(([first]) => first!.how === r.how && first!.needs === r.needs);
    if (same) same.push(r);
    else groups.push([r]);
    return groups;
  }, []);
  const next = ROUTES.filter((r) => r.from === id);
  const closed = CLOSED.filter((c) => c.to === id || c.from === id);
  const left = stop.target - earned;
  return (
    <>
      <Pill>{stop.duration}</Pill>
      <h2 className="mt-3 text-2xl leading-tight font-extrabold">{stop.title}</h2>
      <p className="font-semibold text-soft">{stop.note}</p>
      <p className="mt-3 leading-relaxed">{stop.about}</p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Subjects">{stop.subjects.map((s) => <li key={s}><Pill tone="sky">{s}</Pill></li>)}</ul>

      {rules.length > 0 && (
        <>
          <h3 className="mt-6 font-bold">How to get in</h3>
          <ul className="mt-2 grid gap-3">
            {rules.map((group) => {
              const r = group[0]!;
              return (
                <li key={r.from + r.how} className="glass-inset rounded-3xl p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2"><p className="min-w-32 flex-1 font-bold">From {group.map((g) => stopById(g.from)).map((s) => (s.id.startsWith("sci") ? `${s.title} ${s.note}` : s.title)).join(", ")}</p><Pill tone={HOW[r.how].tone}>{HOW[r.how].label}</Pill></div>
                  <p className="mt-1.5 text-[15px]">{r.needs}</p>
                  {r.source ? <Source source={r.source} /> : <p className="mt-1.5 text-sm text-soft">Usual route. Confirm with the college or employer.</p>}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {closed.length > 0 && (
        <div className="mt-3 rounded-3xl bg-rose-tint/70 p-4">
          <p className="flex items-center gap-2 font-bold text-rose-ink"><Ban size={17} aria-hidden /> Not open</p>
          <p className="mt-1 text-[15px]">{closed[0]!.to === id ? `From ${closed.map((c) => stopById(c.from).title).join(", ")}` : `To ${stopById(closed[0]!.to).title}`}: {closed[0]!.why}</p>
          <Source source={closed[0]!.source} />
        </div>
      )}
      {next.length > 0 && (
        <>
          <h3 className="mt-6 font-bold">Where it leads</h3>
          <ul className="mt-2 flex flex-wrap gap-2">{next.map((r) => <li key={r.to}><button type="button" onClick={() => onOpen(r.to)} className="glass-inset inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-left text-sm font-semibold hover:text-leaf">{stopById(r.to).title}<ArrowRight size={14} className="shrink-0" aria-hidden /></button></li>)}</ul>
        </>
      )}
      <h3 className="mt-6 flex justify-between gap-3 text-sm font-bold">EduEase points goal <span className="tabular-nums">{formatNumber(stop.target)}</span></h3>
      <Bar className="mt-2" value={earned / stop.target} label="Progress to the points goal" />
      <p className="mt-2 text-sm text-soft">{left > 0 ? `${formatNumber(left)} points to go.` : "You have reached it."} This is our goal for you, not an admission rule.</p>
      <p className="mt-4 text-sm text-soft">Rules checked on {RULES_CHECKED}. They change each year, so read the prospectus before you apply.</p>
    </>
  );
}
