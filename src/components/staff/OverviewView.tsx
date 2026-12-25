"use client";

import { NotebookPen } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { averageMark, classAverage, schoolOf, unitOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { schoolRating } from "@/lib/summary";
import type { ViewId } from "@/lib/types";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Stat } from "../ui/Stat";
import { MyClasses } from "../principal/MyClasses";
import { TEACHERS } from "@/data/principal";
import { accountById } from "@/data/schools";
import { routing } from "@/lib/routing";
import { family } from "@/lib/family";

export function OverviewView() {
  const { state, dispatch } = useApp();
  const school = schoolOf(state);
  const go = (view: ViewId) => dispatch({ type: "view", view });
  const routed = routing.use();
  const me = state.account ? TEACHERS[school.id].find((t) => t.name === accountById(state.account!).name) : undefined;
  const fam = family.use();
  const issues = state.complaints.filter((c) => me && routed[c.id]?.teacherId === me.id).length
    + fam.leaves.filter((l) => l.school === school.id && !l.decision).length + fam.notes.filter((n) => n.school === school.id && !n.answeredAt).length;
  const held = state.quizChecks.filter((c) => c.status === "held" && state.students[c.studentId].schoolId === school.id);
  const claims = state.claims.filter((c) => c.status === "waiting" && school.roster.some((p) => p.id === c.personId));
  const rows = school.roster.map((p) => ({ ...p, average: averageMark(state.marks, p.id) ?? 0 })).sort((a, b) => a.average - b.average);
  return (
    <>
      <Heading title={school.name}>{school.area}. Head: {school.head}. {formatNumber(school.studentCount)} students.</Heading>
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={`${classAverage(state.marks, school.roster)}%`} label="Class average" note={school.className} onOpen={() => go("classes")} />
        <Stat value={issues} label="Issues for you" note={issues ? "From the principal and parents" : "None waiting"} alert={issues > 0} onOpen={() => go("issues")} />
        <Stat value={schoolRating(state.reviews, school.id) ?? "None"} label="Student rating" note="Out of 5" />
        <Stat value={held.length + claims.length} label="Waiting for the principal" note="Certificates and quizzes to verify" />
      </Stagger>
      <MyClasses />
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        <Glass className="lg:col-span-7">
          <h2 className="text-xl font-bold">Courses</h2>
          <ul className="mt-3 grid gap-4">
            {school.courses.map((c) => {
              const average = classAverage(state.marks, school.roster, c.id) ?? 0;
              return <li key={c.id}><p className="flex justify-between gap-3 font-semibold">{c.subject}<span className="tabular-nums">{average}%</span></p><p className="mb-1.5 text-sm text-soft">{c.teacher.name}. Now: {unitOf(state, c).name}, unit {unitOf(state, c).done} of {c.unitsTotal}</p><Bar value={average / 100} label={`${c.subject} class average`} /></li>;
            })}
          </ul>
        </Glass>
        <Glass className="lg:col-span-5">
          <h2 className="text-xl font-bold">Your class</h2>
          <p className="text-[15px] text-soft">Students who need the most help come first.</p>
          <ul className="mt-1">{rows.map((p) => <li key={p.id} className="flex justify-between gap-3 border-b border-[#dbe5f0]/80 py-3 last:border-0"><span className="font-semibold">{p.name}</span><span className={`font-bold tabular-nums ${p.average < 65 ? "text-amber-ink" : ""}`}>{p.average}%</span></li>)}</ul>
          <LiquidButton className="mt-4 w-full" onClick={() => go("classes")}><NotebookPen size={17} aria-hidden /> Marks, register and homework</LiquidButton>
        </Glass>
      </Stagger>
    </>
  );
}
