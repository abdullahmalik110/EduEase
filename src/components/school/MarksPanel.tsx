"use client";

import { motion } from "framer-motion";
import { formatDate } from "@/lib/format";
import { averageMark, schoolOf, unitOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { SETTLE } from "../ui/motion";
import { ProgressRing } from "../ui/ProgressRing";
import { WishCourses } from "./WishCourses";

export function MarksPanel() {
  const { state, student } = useApp();
  const school = schoolOf(state);
  const overall = averageMark(state.marks, student.id) ?? 0;
  const courses = school.courses.map((course) => ({
    course, average: averageMark(state.marks, student.id, course.id) ?? 0,
    marks: state.marks.filter((m) => m.personId === student.id && m.courseId === course.id).sort((a, b) => a.at - b.at),
  }));
  const ranked = [...courses].sort((a, b) => b.average - a.average);
  return (
    <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <Glass className="flex flex-wrap items-center gap-x-8 gap-y-4 sm:col-span-2 lg:col-span-3">
        <ProgressRing size={136} stroke={13} value={overall / 100} label={`Overall average ${overall}%`}><p className="text-3xl font-extrabold">{overall}%</p></ProgressRing>
        <div className="min-w-52 flex-1"><h2 className="text-2xl font-extrabold">Your average this session</h2><p className="mt-1 text-soft">Strongest in {ranked[0]!.course.subject}. {ranked.at(-1)!.course.subject} needs the most practice.</p></div>
      </Glass>
      {courses.map(({ course, average, marks }) => (
        <Glass key={course.id} className="flex flex-col">
          <div className="flex items-start justify-between gap-3"><div><h3 className="text-xl font-extrabold">{course.subject}</h3><p className="text-[15px] text-soft">{course.teacher.name}</p></div><p className="text-2xl font-extrabold tabular-nums">{average}%</p></div>
          <ol className="mt-5 flex h-32 items-end gap-3">
            {marks.slice(-4).map((m) => {
              const percent = Math.round((m.got / m.of) * 100);
              return (
                <li key={m.id} className="flex h-full flex-1 flex-col items-center justify-end text-center">
                  <span className="mb-1 text-sm font-bold tabular-nums">{m.got}/{m.of}</span>
                  <motion.span aria-hidden initial={{ height: 0 }} animate={{ height: `${percent * 0.58}%` }} transition={SETTLE} className="w-full max-w-14 rounded-t-xl rounded-b-md bg-linear-to-t from-leaf to-leaf-soft" />
                  <span className="mt-1 text-[13px] leading-tight text-soft" title={`${m.title}, ${formatDate(m.at)}`}>{m.title.replace(/ test$/i, "")}</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-auto pt-5"><p className="mb-1.5 flex justify-between gap-2 text-sm"><span className="font-semibold">Now: {unitOf(state, course).name}</span><span className="whitespace-nowrap text-soft">Unit {unitOf(state, course).done} of {course.unitsTotal}</span></p><Bar value={unitOf(state, course).done / course.unitsTotal} label={`${course.subject} syllabus covered`} /></div>
        </Glass>
      ))}
      <WishCourses />
    </Stagger>
  );
}
