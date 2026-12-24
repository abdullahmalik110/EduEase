"use client";

import { Download } from "lucide-react";
import { SCHOOLS } from "@/data/schools";
import { downloadFile, toCsv } from "@/lib/download";
import { formatAgo, formatPkr, maskName } from "@/lib/format";
import { leavingPoints, notJoined } from "@/lib/history";
import { DISTRICT_ROLL } from "@/data/history";
import { compareSchools, fundingGap, overdue, watchList } from "@/lib/insights";
import { useApp } from "@/lib/store";
import type { SchoolId } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Stat } from "../ui/Stat";
import { Timer } from "../ui/Timer";

/** Where an officer should look first, worked out from the records. Names stay masked here. */
export function InsightsView() {
  const { state, dispatch } = useApp();
  const now = useNow();
  const schools = compareSchools(state, now);
  const late = overdue(state.cases, state.complaints, now);
  const gap = fundingGap(state.cohorts);
  const leaving = leavingPoints();
  const missing = notJoined(state.transfers);
  const top = leaving[0]!;
  const watch = (Object.keys(SCHOOLS) as SchoolId[]).flatMap((id) => watchList(id, state.marks, state.register).filter((w) => w.score >= 3).map((w) => ({ ...w, school: SCHOOLS[id].name })));
  function report() {
    downloadFile("lahore-district-report.csv", toCsv([
      ["School", "Class average %", "Student rating", "Open complaints", "Urgent", "School checks", "Late checks", "Students to watch"],
      ...schools.map((s) => [s.name, s.average ?? "", s.rating ?? "", s.complaints, s.urgent, s.checks, s.lateChecks, s.needHelp]),
      [],
      ["Class", "Students still at school, of 1,000 who started class 1 (demo numbers)"],
      ...DISTRICT_ROLL.map((r) => [r.classLevel, r.students]),
      [],
      ["Funding group", "Students waiting", "PKR to fund them for a term"],
      ...gap.rows.map((r) => [r.title, r.waiting, r.cost]),
    ]));
  }
  return (
    <>
      <Heading title="Insights">Where to look first, worked out from the records as they stand. Names stay masked until you open a record.</Heading>
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={late.length} label="Past the deadline" note={late.length ? "Oldest first below" : "Nothing late"} alert={late.length > 0} />
        <Stat value={watch.length} label="Students to watch" note="Low marks, a drop or absent" alert={watch.length > 0} onOpen={() => dispatch({ type: "view", view: "students" })} />
        <Stat value={gap.students} label="Waiting for a sponsor" note={`${formatPkr(gap.cost)} for a term`} onOpen={() => dispatch({ type: "view", view: "funding" })} />
        <Stat value={schools.filter((s) => s.urgent > 0).length} label="Schools with urgent problems" note={`Of ${schools.length}`} onOpen={() => dispatch({ type: "view", view: "complaints" })} />
      </Stagger>
      <Glass className="mt-5">
        <h2 className="text-xl font-bold">Where students leave school</h2>
        <p className="text-[15px] text-soft">The most leave after class {top.from}: {top.left} of every 1,000 who started class 1. Next, after class {leaving[1]!.from} and class {leaving[2]!.from}.</p>
        <ul className="mt-3 grid gap-2">
          {DISTRICT_ROLL.map((r) => {
            const drop = leaving.slice(0, 3).find((l) => l.to === r.classLevel);
            return <li key={r.classLevel} className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-3 text-[15px]"><span className="font-semibold">Class {r.classLevel}</span><Bar value={r.students / DISTRICT_ROLL[0]!.students} label={`Class ${r.classLevel}: ${r.students} of 1,000 still at school`} /><span className={`text-right tabular-nums ${drop ? "font-bold text-amber-ink" : ""}`}>{r.students}</span></li>;
          })}
        </ul>
        <div className="glass-inset mt-4 rounded-3xl p-4">
          <p className="font-bold">Left a school, not joined another yet: {missing.length}</p>
          {missing.length === 0 ? <p className="text-sm text-soft">Every signed move has a signed arrival.</p> : <ul className="mt-1">{missing.map((t) => <li key={t.id} className="text-sm text-soft">{maskName(t.name)}, left {SCHOOLS[t.from].name} for {t.to}, {formatAgo(t.leftAt, now)}</li>)}</ul>}
        </div>
        <p className="mt-3 text-sm text-soft">Invented numbers for the demo. In a pilot they come from the signed year and transfer lines, so a student who leaves one school and joins none shows up here.</p>
      </Glass>
      <Glass className="mt-5 overflow-x-auto">
        <h2 className="text-xl font-bold">Schools side by side</h2>
        <p className="text-[15px] text-soft">The school that most needs a visit comes first.</p>
        <table className="mt-3 w-full min-w-[640px] text-left text-[15px]">
          <thead className="text-sm text-soft"><tr><th className="py-2 pr-3 font-semibold">School</th><th className="pr-3 font-semibold">Average</th><th className="pr-3 font-semibold">Rating</th><th className="pr-3 font-semibold">Complaints</th><th className="pr-3 font-semibold">Checks</th><th className="font-semibold">To watch</th></tr></thead>
          <tbody>
            {schools.map((s) => (
              <tr key={s.id} className="border-t border-[#dbe5f0]/80">
                <td className="py-3 pr-3 font-bold">{s.name}</td>
                <td className="pr-3 tabular-nums">{s.average ?? "–"}%</td>
                <td className="pr-3 tabular-nums">{s.rating ?? "Too few"}</td>
                <td className={`pr-3 tabular-nums ${s.urgent ? "font-bold text-amber-ink" : ""}`}>{s.complaints}{s.urgent ? ` (${s.urgent} urgent)` : ""}</td>
                <td className={`pr-3 tabular-nums ${s.lateChecks ? "font-bold text-amber-ink" : ""}`}>{s.checks}{s.lateChecks ? ` (${s.lateChecks} late)` : ""}</td>
                <td className="tabular-nums">{s.needHelp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Glass>
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        <div className="grid gap-5 lg:col-span-7">
          <Glass>
            <h2 className="text-xl font-bold">Students to watch</h2>
            <p className="text-[15px] text-soft">Each school sees its own list. Open a record from Students if you need the name; the student is told.</p>
            {watch.length === 0 && <p className="mt-2 text-soft">Nobody stands out today.</p>}
            <ul className="mt-1">{watch.map((w) => <li key={w.id} className="border-b border-[#dbe5f0]/80 py-3 last:border-0"><p className="font-bold">{maskName(w.name)}<span className="font-normal text-soft">, {w.school}</span></p><p className="text-sm text-soft">{w.reasons.join(". ")}. Suggested: {w.action}</p></li>)}</ul>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">Past the deadline</h2>
            {late.length === 0 && <p className="mt-2 text-soft">Every request and complaint is inside its deadline.</p>}
            <ul className="mt-1">{late.slice(0, 6).map((l) => <li key={l.id} className="flex items-start justify-between gap-3 border-b border-[#dbe5f0]/80 py-3 last:border-0"><span><span className="block font-bold">{l.title}</span><span className="text-sm text-soft">{l.kind}</span></span><Timer dueAt={l.dueAt} /></li>)}</ul>
          </Glass>
        </div>
        <div className="grid gap-5 lg:col-span-5">
          <Glass>
            <h2 className="text-xl font-bold">Funding gap</h2>
            <p className="text-[15px] text-soft">What it would take to fund every student still waiting, for one term.</p>
            <ul className="mt-2 grid gap-3">{gap.rows.map((r) => <li key={r.id}><p className="flex justify-between gap-3 text-[15px] font-semibold">{r.title}<span className="tabular-nums">{formatPkr(r.cost)}</span></p><p className="mb-1.5 text-sm text-soft">{r.waiting} waiting</p><Bar value={r.share} label={`${r.title} share funded`} /></li>)}</ul>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">District report</h2>
            <p className="text-[15px] text-soft">A spreadsheet of the comparison and the funding gap, with no student names.</p>
            <LiquidButton tone="clear" className="mt-4 w-full" onClick={report}><Download size={18} aria-hidden /> Download the district report</LiquidButton>
          </Glass>
        </div>
      </Stagger>
    </>
  );
}
