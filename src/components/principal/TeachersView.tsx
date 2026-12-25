"use client";

import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, UserRoundCheck } from "lucide-react";
import { useState } from "react";
import { FULL_LOAD, PERIODS_PER_SUBJECT, TEACHERS } from "@/data/principal";
import { assign, resetAssignments, useAssignments } from "@/lib/assignments";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { useSections } from "./usePrincipal";
import { TeacherReport } from "./TeacherReport";

/** The principal gives each subject of each section to a teacher, and sees how busy every teacher is. */
export function TeachersView() {
  const { state } = useApp();
  const school = schoolOf(state);
  const sections = useSections();
  const assigned = useAssignments(school.id);
  const [sectionId, setSectionId] = useState(sections[0]!.id);
  const [saved, setSaved] = useState<string>();
  const section = sections.find((s) => s.id === sectionId)!;
  const teachers = TEACHERS[school.id];
  const load = (id: string) => Object.values(assigned).filter((t) => t === id).length * PERIODS_PER_SUBJECT;
  const pick = (subject: string, teacherId: string) => {
    assign(school.id, `${section.id}:${subject}`, teacherId || null);
    const name = teachers.find((t) => t.id === teacherId)?.name;
    setSaved(name ? `${name} now teaches ${subject} in ${section.name}.` : `${subject} in ${section.name} has no teacher now.`);
  };
  return (
    <>
      <Heading title="Teachers">Give each subject to a teacher. A teacher who signs in on this device sees the classes you give them.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 lg:grid-cols-12">
        <Glass className="lg:col-span-7">
          <label htmlFor="assign-section" className="text-sm font-bold text-soft">Section</label>
          <select id="assign-section" className="field mt-1 w-full" value={sectionId} onChange={(e) => { setSectionId(e.target.value); setSaved(undefined); }}>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <ul className="mt-4 grid gap-3">
            {section.subjects.map((subject) => {
              const slot = `${section.id}:${subject}`;
              const who = assigned[slot];
              const can = teachers.filter((t) => t.subjects.includes(subject));
              return (
                <li key={subject} className="glass-inset flex flex-wrap items-center gap-3 rounded-3xl p-3.5">
                  <div className="min-w-32 flex-1"><p className="font-bold">{subject}</p>{!who && <Pill tone="amber">No teacher</Pill>}</div>
                  <label htmlFor={`t-${slot}`} className="sr-only">Teacher for {subject}</label>
                  <select id={`t-${slot}`} className="field min-w-48 flex-1" value={who ?? ""} onChange={(e) => pick(subject, e.target.value)}>
                    <option value="">Not assigned</option>
                    {can.map((t) => <option key={t.id} value={t.id}>{t.name} · {load(t.id)} periods a week</option>)}
                  </select>
                </li>
              );
            })}
          </ul>
          <AnimatePresence>{saved && <motion.p role="status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={SETTLE} className="mt-4 flex items-center gap-2 rounded-2xl bg-mint/70 px-4 py-3 text-[15px] font-semibold"><UserRoundCheck size={18} className="text-leaf" aria-hidden />{saved}</motion.p>}</AnimatePresence>
          <button type="button" onClick={() => { resetAssignments(school.id); setSaved("Back to the starting timetable."); }} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf"><RotateCcw size={14} aria-hidden /> Undo all changes</button>
        </Glass>
        <Glass className="lg:col-span-5">
          <h2 className="text-xl font-bold">How busy each teacher is</h2>
          <p className="text-sm text-soft">About {PERIODS_PER_SUBJECT} periods a week for each subject in a section. A full week is {FULL_LOAD}.</p>
          <ul className="mt-3 grid gap-3">
            {[...teachers].sort((a, b) => load(b.id) - load(a.id)).map((t) => {
              const n = load(t.id);
              return (
                <li key={t.id}>
                  <p className="flex justify-between gap-3 text-[15px]"><span className="font-semibold">{t.name}</span><span className={`tabular-nums ${n > FULL_LOAD ? "font-bold text-rose-ink" : "text-soft"}`}>{n} periods</span></p>
                  <p className="mb-1 text-xs text-soft">{t.subjects.join(", ")}</p>
                  <Bar value={n / FULL_LOAD} label={`${t.name}'s week`} />
                </li>
              );
            })}
          </ul>
        </Glass>
      </Stagger>
      <TeacherReport load={load} />
    </>
  );
}
