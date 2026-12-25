"use client";

import { AlertTriangle, CalendarCheck, GraduationCap, UsersRound } from "lucide-react";
import { TEACHERS } from "@/data/principal";
import { useAssignments } from "@/lib/assignments";
import { issuesOf } from "@/lib/complaints";
import { formatNumber } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { isOpen, schoolRating } from "@/lib/summary";
import type { ViewId } from "@/lib/types";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { Pill } from "../ui/Pill";
import { Stat } from "../ui/Stat";
import { DistrictInbox } from "./DistrictInbox";
import { TransfersCard } from "../staff/TransfersCard";
import { teacherName, useSections } from "./usePrincipal";

/** The principal's view of the whole school: every section today, what needs them, and the teachers. */
export function PrincipalView() {
  const { state, dispatch } = useApp();
  const school = schoolOf(state);
  const sections = useSections();
  const assigned = useAssignments(school.id);
  const go = (view: ViewId) => dispatch({ type: "view", view });
  const students = sections.reduce((n, s) => n + s.students, 0);
  const present = Math.round(sections.reduce((n, s) => n + s.attendance * s.students, 0) / students);
  const average = Math.round(sections.reduce((n, s) => n + s.average * s.students, 0) / students);
  const open = sections.flatMap((s) => s.subjects.filter((sub) => !assigned[`${s.id}:${sub}`]).map((sub) => `${s.name}: ${sub}`));
  const complaints = state.complaints.filter((c) => c.schoolId === school.id && c.handler === "school" && isOpen(c));
  const urgent = issuesOf(complaints).filter((i) => i.urgency === "emergency" || i.urgency === "high").length;
  const worry = sections.filter((s) => s.attendance < 85 || s.average < 60);
  return (
    <>
      <Heading title={school.name}>{school.area}. You are the principal. {formatNumber(school.studentCount)} students on the roll; the sections below are the ones in this demo.</Heading>
      <DistrictInbox />
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={`${present}%`} label="Present today" note={`${sections.length} sections`} alert={present < 85} />
        <Stat value={`${average}%`} label="School average" note="This session's tests" />
        <Stat value={open.length} label="Subjects with no teacher" note={open.length ? "Assign them in Teachers" : "Every subject is covered"} alert={open.length > 0} onOpen={() => go("teachers")} />
        <Stat value={complaints.length} label="Complaints to answer" note={urgent ? `${urgent} urgent` : complaints.length ? "None urgent" : "None waiting"} alert={urgent > 0} onOpen={() => go("concerns")} />
      </Stagger>
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        <Glass className="lg:col-span-8">
          <h2 className="flex items-center gap-2 text-xl font-bold"><CalendarCheck size={20} className="text-leaf" aria-hidden /> Every section today</h2>
          <div className="no-scrollbar mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead className="text-sm text-soft"><tr><th className="py-2 font-semibold">Section</th><th className="font-semibold">Present</th><th className="font-semibold">Average</th><th className="font-semibold">Class teacher</th></tr></thead>
              <tbody>
                {sections.map((s) => (
                  <tr key={s.id} className="border-t border-[#dbe5f0]/80">
                    <td className="py-3 pr-3"><p className="font-bold">{s.name}</p><p className="text-sm text-soft">{s.students} students{s.live ? " · live in this demo" : ""}</p></td>
                    <td className="w-36 pr-4"><p className={`text-sm font-bold tabular-nums ${s.attendance < 85 ? "text-rose-ink" : ""}`}>{s.attendance}%</p><Bar value={s.attendance / 100} label={`${s.name} present today`} /></td>
                    <td className={`pr-4 font-bold tabular-nums ${s.average < 60 ? "text-rose-ink" : ""}`}>{s.average}%</td>
                    <td className="text-sm">{teacherName(school.id, s.classTeacher)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Glass>
        <div className="grid gap-5 lg:col-span-4">
          <Glass>
            <h2 className="flex items-center gap-2 text-xl font-bold"><AlertTriangle size={19} className="text-amber-ink" aria-hidden /> Needs your attention</h2>
            <ul className="mt-3 grid gap-2.5">
              {worry.map((s) => <li key={s.id} className="glass-inset rounded-2xl p-3"><p className="font-bold">{s.name}</p><p className="text-sm text-soft">{[s.attendance < 85 && `only ${s.attendance}% present`, s.average < 60 && `average ${s.average}%`].filter(Boolean).join(", ")}</p></li>)}
              {open.slice(0, 3).map((o) => <li key={o} className="glass-inset rounded-2xl p-3"><p className="font-bold">No teacher yet</p><p className="text-sm text-soft">{o}</p></li>)}
              {worry.length === 0 && open.length === 0 && <li className="text-soft">Nothing today.</li>}
            </ul>
          </Glass>
          <TransfersCard />
          <Glass>
            <h2 className="flex items-center gap-2 text-xl font-bold"><UsersRound size={19} className="text-leaf" aria-hidden /> Staff</h2>
            <p className="mt-2 text-[15px]">{TEACHERS[school.id].length} teachers. Students rate the school <strong>{schoolRating(state.reviews, school.id) ?? "not yet"}</strong> out of 5.</p>
            <button type="button" onClick={() => go("teachers")} className="liquid-clear mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold"><GraduationCap size={16} aria-hidden /> Assign teachers</button>
            <div className="mt-3 flex flex-wrap gap-2"><Pill tone="leaf">{sections.length} sections</Pill><Pill tone={open.length ? "amber" : "leaf"}>{open.length} open subjects</Pill></div>
          </Glass>
        </div>
      </Stagger>
    </>
  );
}
