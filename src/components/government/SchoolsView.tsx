"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ClipboardList, Megaphone, School as SchoolIcon } from "lucide-react";
import { NoticesTab } from "./NoticesTab";
import { useState } from "react";
import { SCHOOLS } from "@/data/schools";
import { formatNumber } from "@/lib/format";
import { classAverage, unitOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { isOpen, schoolRating } from "@/lib/summary";
import type { School } from "@/lib/types";
import { ReviewSummary } from "../school/ReviewSummary";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Segmented } from "../ui/Segmented";
import { Sheet } from "../ui/Sheet";
import { TaskRow } from "./TaskRow";

type Tab = "schools" | "checks" | "notices";

export function SchoolsView() {
  const [tab, setTab] = useState<Tab>("schools");
  return (
    <>
      <Heading title="Schools" />
      <div className="mt-4"><Segmented id="schools-tab" label="Schools" value={tab} onChange={setTab} options={[
        { value: "schools", label: "Schools", icon: <SchoolIcon size={16} /> }, { value: "checks", label: "Checks", icon: <ClipboardList size={16} /> }, { value: "notices", label: "Notices", icon: <Megaphone size={16} /> }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-6">
          {tab === "schools" ? <Schools /> : tab === "notices" ? <NoticesTab /> : <Checks />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Schools() {
  const { state } = useApp();
  const [open, setOpen] = useState<School>();
  const ranked = Object.values(SCHOOLS).map((s) => {
    const mine = state.complaints.filter((c) => c.schoolId === s.id);
    const solved = mine.filter((c) => !isOpen(c)).length;
    const present = s.roster.filter((p) => (state.register[p.id] ?? "present") !== "absent").length;
    return { s, average: classAverage(state.marks, s.roster) ?? 0, rating: schoolRating(state.reviews, s.id), open: mine.length - solved, solved: mine.length ? Math.round((solved / mine.length) * 100) : 100, present: Math.round((present / s.roster.length) * 100) };
  }).sort((a, b) => a.average + a.solved / 4 - (b.average + b.solved / 4));
  return (
    <>
      <Glass className="mb-5">
        <h2 className="text-xl font-bold">Schools compared</h2>
        <p className="text-sm text-soft">The school that needs the most help comes first, by marks and by how many complaints it has solved.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <thead className="text-sm text-soft"><tr><th className="py-2 pr-3 font-semibold">School</th><th className="pr-3 font-semibold">Average marks</th><th className="pr-3 font-semibold">Here today</th><th className="pr-3 font-semibold">Complaints solved</th><th className="pr-3 font-semibold">Open</th><th className="font-semibold">Rating</th></tr></thead>
            <tbody>{ranked.map((r, i) => (
              <tr key={r.s.id} className="border-t border-[#dbe5f0]/80">
                <td className="py-2.5 pr-3 font-semibold">{r.s.name}{i === 0 && ranked.length > 1 && <span className="ml-2 rounded-full bg-[#fdf1d8] px-2 py-0.5 text-xs font-bold">Help first</span>}</td>
                <td className="pr-3 tabular-nums">{r.average}%</td><td className="pr-3 tabular-nums">{r.present}%</td><td className="pr-3 tabular-nums">{r.solved}%</td>
                <td className={`pr-3 tabular-nums ${r.open ? "font-bold text-rose-ink" : ""}`}>{r.open}</td><td>{r.rating ? `${r.rating} of 5` : "None yet"}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Glass>
      <Stagger className="grid gap-5 lg:grid-cols-2">
        {Object.values(SCHOOLS).map((s) => (
          <Glass key={s.id} className="flex flex-col">
            <h2 className="text-xl font-extrabold">{s.name}</h2>
            <p className="text-soft">{s.area}. Head: {s.head}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4">
              {[["Students", formatNumber(s.studentCount)], ["Average marks", `${classAverage(state.marks, s.roster)}%`], ["Student rating", schoolRating(state.reviews, s.id) ?? "None yet"], ["Open complaints", state.complaints.filter((c) => c.schoolId === s.id && isOpen(c)).length]].map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse"><dt className="text-sm text-soft">{label}</dt><dd className="text-2xl font-extrabold tabular-nums">{value}</dd></div>
              ))}
            </dl>
            <div className="mt-auto pt-5"><LiquidButton className="w-full" aria-label={`Open ${s.name}`} onClick={() => setOpen(s)}>Courses, teachers and reviews</LiquidButton></div>
          </Glass>
        ))}
      </Stagger>
      <Sheet open={!!open} onClose={() => setOpen(undefined)} title={open?.name ?? ""} side="drawer">
        {open && (
          <Stagger className="grid gap-5">
            <Glass>
              <h3 className="text-lg font-bold">{open.className}</h3>
              <ul className="mt-3 grid gap-4">
                {open.courses.map((c) => {
                  const average = classAverage(state.marks, open.roster, c.id) ?? 0;
                  return <li key={c.id}><p className="flex justify-between font-semibold">{c.subject}<span className="tabular-nums">{average}%</span></p><p className="mb-1.5 text-sm text-soft">{c.teacher.name}. Unit {unitOf(state, c).done} of {c.unitsTotal}</p><Bar value={average / 100} label={`${c.subject} class average`} /></li>;
                })}
              </ul>
            </Glass>
            <ReviewSummary school={open} />
          </Stagger>
        )}
      </Sheet>
    </>
  );
}

function Checks() {
  const { state } = useApp();
  const tasks = [...state.tasks].sort((a, b) => Number(a.status === "done") - Number(b.status === "done") || a.dueAt - b.dueAt);
  return (
    <Stagger className="max-w-3xl">
      <Glass><h2 className="text-xl font-bold">School checks and grievances</h2><ul className="mt-1">{tasks.map((t) => <TaskRow key={t.id} task={t} />)}</ul></Glass>
    </Stagger>
  );
}
