"use client";

import { HandHeart } from "lucide-react";
import { accountById } from "@/data/schools";
import { formatAgo, formatNumber, formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Stat } from "../ui/Stat";

export function GivingView() {
  const { state, dispatch } = useApp();
  const now = useNow();
  const org = accountById(state.account!).org!;
  const mine = state.funding.filter((b) => b.foundation === org);
  const fees = mine.reduce((sum, b) => sum + b.tuition, 0);
  const stipends = mine.reduce((sum, b) => sum + b.stipend, 0);
  const groups = state.cohorts
    .map((c) => ({ ...c, byMe: mine.filter((b) => b.cohortId === c.id).reduce((sum, b) => sum + b.students, 0) }))
    .filter((c) => c.byMe > 0);
  const waiting = state.cohorts.reduce((sum, c) => sum + c.students - c.funded, 0);
  return (
    <>
      <Heading title={org}>What your gifts paid for, and who still needs a sponsor.</Heading>
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={mine.reduce((sum, b) => sum + b.students, 0)} label="Students supported" note="Each for one term" />
        <Stat value={formatNumber(fees + stipends)} label="PKR given" note={`${mine.length} ${mine.length === 1 ? "gift" : "gifts"}`} />
        <Stat value={groups.length} label="Groups you support" note={`Of ${state.cohorts.length} groups`} />
        <Stat value={waiting} label="Still waiting" note="Across all groups" onOpen={() => dispatch({ type: "view", view: "groups" })} />
      </Stagger>
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        <Glass className="lg:col-span-7">
          <h2 className="text-xl font-bold">Your groups</h2>
          <ul className="mt-2">
            {groups.map((c) => (
              <li key={c.id} className="border-b border-[#dbe5f0]/80 py-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap justify-between gap-x-3"><p className="font-bold">{c.title}</p><p className="font-semibold text-leaf">{c.byMe} by you</p></div>
                <p className="text-sm text-soft">{c.area}. Average result {c.averageScore}%.</p>
                <Bar className="mt-2.5" value={c.funded / c.students} label={`${c.title} funded by everyone`} />
                <p className="mt-1.5 text-sm text-soft">{c.funded} of {c.students} funded by all foundations</p>
              </li>
            ))}
          </ul>
        </Glass>
        <Glass className="lg:col-span-5">
          <h2 className="text-xl font-bold">How it was used</h2>
          {[["School fees", fees], ["Stipends to guardians", stipends]].map(([label, value]) => (
            <div key={label} className="mt-4"><p className="mb-1.5 flex justify-between gap-3 text-[15px] font-semibold">{label}<span className="tabular-nums">{formatPkr(Number(value))}</span></p><Bar value={Number(value) / Math.max(1, fees + stipends)} label={String(label)} /></div>
          ))}
          <h3 className="mt-7 font-bold">Your last gifts</h3>
          <ul className="mt-1">
            {[...mine].reverse().slice(0, 4).map((b) => <li key={b.index} className="flex justify-between gap-3 border-b border-[#dbe5f0]/80 py-2.5 text-[15px] last:border-0"><span>{b.students} {b.students === 1 ? "student" : "students"}<span className="block text-sm text-soft">{formatAgo(b.at, now)}</span></span><span className="font-bold tabular-nums">{formatPkr(b.tuition + b.stipend)}</span></li>)}
          </ul>
          <LiquidButton className="mt-5 w-full" onClick={() => dispatch({ type: "view", view: "groups" })}><HandHeart size={18} aria-hidden /> Fund more students</LiquidButton>
        </Glass>
      </Stagger>
    </>
  );
}
