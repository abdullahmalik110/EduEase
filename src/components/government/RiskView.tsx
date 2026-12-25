"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BellRing, Check, School, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { SECTIONS } from "@/data/principal";
import { SCHOOLS } from "@/data/schools";
import { watchList } from "@/lib/insights";
import { classAverage } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { SchoolId } from "@/lib/types";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Stat } from "../ui/Stat";

const masked = (name: string) => name.split(" ").map((p, i) => (i === 0 ? `${p[0]}${"•".repeat(Math.max(2, p.length - 1))}` : `${p[0]}.`)).join(" ");

/**
 * Early warning across the district: sections where attendance or marks are falling, and students whose signs point
 * to leaving school. Names stay masked; the school, which knows the child, does the follow-up.
 */
export function RiskView() {
  const { state } = useApp();
  const [raised, setRaised] = useState<Record<string, number>>({});
  const schools = Object.keys(SCHOOLS) as SchoolId[];
  const sections = schools.flatMap((id) => SECTIONS[id].map((s) => {
    if (!s.live) return { ...s, school: id };
    const roster = SCHOOLS[id].roster;
    const marked = roster.filter((p) => state.register[p.id]);
    const here = marked.filter((p) => state.register[p.id] !== "absent").length;
    return { ...s, school: id, students: roster.length, attendance: marked.length ? Math.round((here / marked.length) * 100) : 0, average: classAverage(state.marks, roster) ?? 0 };
  }));
  const weak = sections.filter((s) => s.attendance < 85 || s.average < 60).sort((a, b) => a.attendance - b.attendance);
  const people = schools.flatMap((id) => watchList(id, state.marks, state.register).filter((w) => w.score >= 3).map((w) => ({ ...w, school: id })));
  const students = sections.reduce((n, s) => n + s.students, 0);
  const present = Math.round(sections.reduce((n, s) => n + s.attendance * s.students, 0) / students);
  return (
    <>
      <Heading title="At risk of leaving school">Where attendance or marks are falling. Names stay hidden: you ask the school, and the school follows up with the family.</Heading>
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={`${present}%`} label="Present today" note={`${sections.length} sections, ${schools.length} schools`} alert={present < 85} />
        <Stat value={weak.length} label="Sections to watch" note="Under 85% present or 60% average" alert={weak.length > 0} />
        <Stat value={people.length} label="Students to follow up" note="Several warning signs at once" alert={people.length > 0} />
        <Stat value={Object.keys(raised).length} label="Raised with schools" note="By you, today" />
      </Stagger>
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        <Glass className="lg:col-span-7">
          <h2 className="flex items-center gap-2 text-xl font-bold"><School size={20} className="text-leaf" aria-hidden /> Sections to watch</h2>
          <ul className="mt-3 grid gap-3">
            {weak.map((s) => (
              <li key={s.school + s.id} className="glass-inset rounded-3xl p-4">
                <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-bold">{s.name}</p><p className="text-sm text-soft">{SCHOOLS[s.school].name}</p></div>
                  <div className="flex gap-2">{s.attendance < 85 && <Pill tone="rose">{s.attendance}% present</Pill>}{s.average < 60 && <Pill tone="amber">Average {s.average}%</Pill>}</div></div>
                <Bar className="mt-3" value={s.attendance / 100} label={`${s.name} present today`} />
              </li>
            ))}
            {weak.length === 0 && <li className="text-soft">Every section is above both lines today.</li>}
          </ul>
        </Glass>
        <Glass className="lg:col-span-5">
          <h2 className="flex items-center gap-2 text-xl font-bold"><TriangleAlert size={19} className="text-amber-ink" aria-hidden /> Students to follow up</h2>
          <p className="text-sm text-soft">From each school's register and marks. Only the school sees the name.</p>
          <ul className="mt-3 grid gap-3">
            {people.map((p) => {
              const key = `${p.school}:${p.id}`;
              return (
                <li key={key} className="glass-inset rounded-3xl p-4">
                  <p className="font-bold">{masked(p.name)} <span className="font-normal text-soft">· {SCHOOLS[p.school].className}</span></p>
                  <p className="text-sm text-soft">{SCHOOLS[p.school].name}</p>
                  <p className="mt-1.5 text-[15px]">{p.reasons.join(", ")}.</p>
                  {p.action && <p className="text-sm font-semibold text-leaf">Suggested: {p.action.toLowerCase()}</p>}
                  <AnimatePresence mode="wait" initial={false}>
                    {raised[key] ? (
                      <motion.p key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={SETTLE} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-leaf"><Check size={15} aria-hidden /> Raised with the school at {new Date(raised[key]!).toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit" })}</motion.p>
                    ) : (
                      <motion.button key="ask" type="button" onClick={() => setRaised({ ...raised, [key]: Date.now() })} className="liquid-clear mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold"><BellRing size={15} aria-hidden /> Ask the school to follow up</motion.button>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
            {people.length === 0 && <li className="text-soft">Nobody shows several warning signs today.</li>}
          </ul>
          <p className="mt-3 text-xs text-soft">In this demo the request is noted on this screen only.</p>
        </Glass>
      </Stagger>
    </>
  );
}
