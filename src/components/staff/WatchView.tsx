"use client";

import { dayOf, family, onLeave } from "@/lib/family";
import { Download, MessageSquareText, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { downloadFile, toCsv } from "@/lib/download";
import { formatAgo } from "@/lib/format";
import type { Watch } from "@/lib/insights";
import { useNow } from "@/lib/useNow";
import { watchList } from "@/lib/insights";
import { averageMark, schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { Bar } from "../ui/Bar";
import { GuardianNote } from "./GuardianNote";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";
import { Stat } from "../ui/Stat";

const PRESENCE = { present: "Present", late: "Late", absent: "Absent" } as const;

/** Early warning for the class. It only points; the teacher decides what to do. */
export function WatchView() {
  const { state, dispatch } = useApp();
  const school = schoolOf(state);
  const [showAll, setShowAll] = useState(false);
  const [noteFor, setNoteFor] = useState<Watch | null>(null);
  const now = useNow();
  const sent = state.outbox.filter((m) => m.kind === "note" && school.roster.some((p) => p.id === m.personId));
  const { leaves } = family.use();
  // A child on approved leave is not a worry for being away today.
  const register = Object.fromEntries(Object.entries(state.register).filter(([id, p]) => !(p === "absent" && onLeave(leaves, id, dayOf(now)))));
  const rows = watchList(school.id, state.marks, register);
  const flagged = rows.filter((r) => r.score > 0);
  const fine = rows.filter((r) => r.score === 0);
  const count = (p: "present" | "late" | "absent") => school.roster.filter((x) => (state.register[x.id] ?? "present") === p).length;
  const subjects = school.courses.map((c) => {
    const each = school.roster.map((p) => averageMark(state.marks, p.id, c.id)).filter((n): n is number => n !== undefined);
    return { id: c.id, subject: c.subject, teacher: c.teacher.name, below: each.filter((n) => n < 60).length, of: each.length };
  }).sort((a, b) => b.below - a.below);
  function report() {
    downloadFile(`${school.id}-class-report.csv`, toCsv([
      ["Student", "Average %", "Weakest subject", "Weakest %", "Today", "Reasons", "Suggested step"],
      ...rows.map((r) => [r.name, r.average ?? "", r.weakest?.subject ?? "", r.weakest?.average ?? "", r.presence ? PRESENCE[r.presence] : "Not marked", r.reasons.join("; "), r.action ?? ""]),
    ]));
  }
  return (
    <>
      <Heading title="Needs help">Students to check on first, from marks and today's register. It suggests a step; you decide.</Heading>
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={flagged.length} label="To check on" note={`Of ${rows.length} in ${school.className}`} alert={flagged.some((r) => r.score >= 3)} />
        <Stat value={count("present")} label="Present today" note="From the register" onOpen={() => dispatch({ type: "view", view: "classes" })} />
        <Stat value={count("late")} label="Late today" note="From the register" />
        <Stat value={count("absent")} label="Absent today" note={count("absent") ? "Worth a call home" : "Everyone came"} alert={count("absent") > 0} />
      </Stagger>
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        <Glass className="lg:col-span-7">
          <h2 className="flex items-center gap-2 text-xl font-bold"><TriangleAlert size={19} className="text-amber-ink" aria-hidden /> Check on these first</h2>
          {flagged.length === 0 && <p className="mt-2 text-soft">Nobody stands out today.</p>}
          <ul className="mt-1">
            {flagged.map((r) => (
              <li key={r.id} className="border-b border-[#dbe5f0]/80 py-3.5 last:border-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="font-bold">{r.name}</p>{r.action && <Pill tone={r.score >= 3 ? "amber" : "plain"}>{r.action}</Pill>}</div>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">{r.reasons.map((x) => <li key={x} className="rounded-full bg-white/70 px-2.5 py-0.5 text-sm text-soft">{x}</li>)}</ul>
                <button type="button" onClick={() => setNoteFor(r)} className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-leaf">
                  <MessageSquareText size={16} aria-hidden /> {sent.some((m) => m.personId === r.id) ? "Write another note to the guardian" : "Write a note to the guardian"}
                </button>
              </li>
            ))}
          </ul>
          {fine.length > 0 && (
            <button type="button" className="mt-3 text-sm font-semibold text-leaf" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
              {showAll ? "Hide" : `Show the ${fine.length} doing fine`}
            </button>
          )}
          {showAll && <ul className="mt-2">{fine.map((r) => <li key={r.id} className="flex justify-between gap-3 py-1.5 text-[15px]"><span>{r.name}</span><span className="tabular-nums text-soft">{r.average ?? "–"}%</span></li>)}</ul>}
        </Glass>
        <div className="grid gap-5 lg:col-span-5">
          <Glass>
            <h2 className="text-xl font-bold">Weak spots by subject</h2>
            <p className="text-[15px] text-soft">Students averaging under 60% in each subject.</p>
            <ul className="mt-2 grid gap-3">
              {subjects.map((s) => <li key={s.id}><p className="flex justify-between gap-3 text-[15px] font-semibold">{s.subject}<span className="tabular-nums">{s.below} of {s.of}</span></p><p className="mb-1.5 text-sm text-soft">{s.teacher}</p><Bar value={s.of ? s.below / s.of : 0} label={`${s.subject} students under 60%`} /></li>)}
            </ul>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">Notes sent to guardians</h2>
            <p className="text-[15px] text-soft">Simulated text messages. Each was approved by a teacher.</p>
            {sent.length === 0 && <p className="mt-2 text-soft">None yet.</p>}
            <ul className="mt-1">{sent.slice(0, 5).map((m) => <li key={m.id} className="border-b border-[#dbe5f0]/80 py-2.5 last:border-0"><p className="font-semibold">{m.name}<span className="font-normal text-soft">, {formatAgo(m.at, now)}</span></p><p className="text-sm text-soft" dir="auto">{m.text}</p></li>)}</ul>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">Class report</h2>
            <p className="text-[15px] text-soft">A spreadsheet of this list for the head teacher or a parents' meeting.</p>
            <LiquidButton tone="clear" className="mt-4 w-full" onClick={report}><Download size={18} aria-hidden /> Download the class report</LiquidButton>
          </Glass>
        </div>
      </Stagger>
      <GuardianNote watch={noteFor} onClose={() => setNoteFor(null)} />
    </>
  );
}
