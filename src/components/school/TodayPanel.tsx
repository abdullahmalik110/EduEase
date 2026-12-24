"use client";

import { motion } from "framer-motion";
import { Check, Megaphone } from "lucide-react";
import { DAY, formatAgo, formatDate } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import type { Presence } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { LIQUID } from "../ui/motion";
import { Pill } from "../ui/Pill";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PRESENCE: Record<Presence, { label: string; dot: string }> = {
  present: { label: "Present", dot: "bg-leaf" }, late: { label: "Late", dot: "bg-[#eba93a]" }, absent: { label: "Absent", dot: "bg-[#d4525f]" },
};
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

export function TodayPanel() {
  const t = useT();
  const { state, student, dispatch } = useApp();
  const now = useNow();
  const school = schoolOf(state);
  const date = new Date(now);
  const weekday = (date.getDay() + 6) % 7;
  const shownDay = weekday === 6 ? 0 : weekday;
  const at = weekday === 6 ? -1 : date.getHours() * 60 + date.getMinutes();
  const lessons = school.timetable[shownDay]!.map((id, i) => ({ start: school.periods[i]!, course: school.courses.find((c) => c.id === id)! }));
  const homework = state.homework.filter((h) => h.schoolId === school.id).sort((a, b) => a.dueAt - b.dueAt);
  const today = state.register[student.id] ?? "present";
  // The last 24 school days. The missed ones are fixed, so they agree with the attendance record.
  const past = Array.from({ length: 23 }, (_, i): Presence => (i === 6 ? "absent" : i === 15 ? "late" : "present"));

  return (
    <Stagger className="grid items-start gap-5 lg:grid-cols-12">
      <Glass className="lg:col-span-5">
        <h2 className="text-xl font-bold">{weekday === 6 ? "Monday's lessons" : "Today's lessons"}</h2>
        <p className="text-soft">{DAYS[shownDay]}</p>
        <ol className="mt-3">
          {lessons.map(({ start, course }) => {
            const on = at >= minutes(start) && at < minutes(start) + 45;
            return (
              <li key={start} aria-current={on ? "time" : undefined} className={`-mx-3 flex items-center gap-4 rounded-2xl px-3 py-2.5 ${on ? "bg-mint" : ""}`}>
                <span className="w-12 font-mono text-sm font-semibold">{start}</span>
                <span className="min-w-0 flex-1"><span className="block font-bold">{course.subject}</span><span className="block text-sm text-soft">{course.teacher.name}</span></span>
                {on && <Pill tone="leaf" className="bg-white!">Now</Pill>}
              </li>
            );
          })}
        </ol>
      </Glass>
      <div className="grid gap-5 lg:col-span-7">
        <Glass>
          <h2 className="text-xl font-bold">{t("Homework")}</h2>
          <ul className="mt-2">
            {homework.map((h) => {
              const done = state.homeworkDone.includes(h.id);
              return (
                <li key={h.id}>
                  <label className="relative flex min-h-14 cursor-pointer items-center gap-3.5 border-b border-[#dbe5f0]/80 py-2">
                    <input type="checkbox" className="peer sr-only" checked={done} onChange={() => dispatch({ type: "homework", id: h.id })} />
                    <motion.span aria-hidden key={String(done)} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={LIQUID} className={`grid size-7 shrink-0 place-items-center rounded-full peer-focus-visible:outline-3 peer-focus-visible:outline-leaf/60 ${done ? "bg-leaf text-white" : "bg-white ring-2 ring-[#b9c9dc]"}`}>{done && <Check size={15} strokeWidth={3.5} />}</motion.span>
                    <span className="min-w-0 flex-1"><span className={`block font-semibold ${done ? "text-soft line-through" : ""}`}>{h.title}</span><span className="block text-sm text-soft">{school.courses.find((c) => c.id === h.courseId)?.subject}, due {h.dueAt - now < 1.5 * DAY ? "tomorrow" : formatDate(h.dueAt)}</span></span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Glass>
        <Glass>
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">{t("Attendance")}</h2><Pill tone={today === "present" ? "leaf" : today === "late" ? "amber" : "rose"}>Today: {PRESENCE[today].label}</Pill></div>
          <p className="text-soft"><strong className="text-3xl font-extrabold text-ink">{student.attendance}%</strong> this session</p>
          <div className="mt-3 flex flex-wrap gap-1.5" role="img" aria-label="Last 24 school days: 1 absent, 1 late">{[...past, today].map((p, i) => <span key={i} className={`size-5 rounded-lg ${PRESENCE[p].dot}`} />)}</div>
          <p className="mt-3 flex flex-wrap gap-4 text-sm text-soft">{Object.values(PRESENCE).map((p) => <span key={p.label} className="flex items-center gap-1.5"><span aria-hidden className={`size-3 rounded ${p.dot}`} />{p.label}</span>)}</p>
        </Glass>
        <Glass>
          <h2 className="flex items-center gap-2 text-xl font-bold"><Megaphone size={20} aria-hidden /> Notices</h2>
          <ul className="mt-1">{state.notices.filter((n) => n.schoolId === school.id).map((n) => <li key={n.id} className="border-b border-[#dbe5f0]/80 py-3 last:border-0"><p className="font-bold">{n.title}</p><p className="text-[15px]">{n.body}</p><p className="text-sm text-soft">{formatAgo(n.at, now)}</p></li>)}</ul>
        </Glass>
      </div>
    </Stagger>
  );
}
