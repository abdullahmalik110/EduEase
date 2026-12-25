"use client";

import { TEACHERS } from "@/data/principal";
import { lectures } from "@/lib/lectures";
import { classAverage, schoolOf } from "@/lib/reducer";
import { routing } from "@/lib/routing";
import { useApp } from "@/lib/store";
import { Glass } from "../ui/Glass";

const HOUR = 3_600_000;

/** One line per teacher: their week, what students think, their class results and the complaints passed to them. */
export function TeacherReport({ load }: { load: (id: string) => number }) {
  const { state } = useApp();
  const school = schoolOf(state);
  const routed = routing.use();
  const shared = lectures.use().filter((l) => l.school === school.id);
  const rows = TEACHERS[school.id].map((t) => {
    const courses = school.courses.filter((c) => c.teacher.id === t.id);
    const rates = state.teacherRatings.filter((r) => r.teacherId === t.id);
    const rating = rates.length ? Math.round((rates.reduce((s, r) => s + r.clear + r.respectful, 0) / (rates.length * 2)) * 10) / 10 : undefined;
    const results = courses.map((c) => classAverage(state.marks, school.roster, c.id)).filter((n): n is number => n !== undefined);
    const result = results.length ? Math.round(results.reduce((a, b) => a + b, 0) / results.length) : undefined;
    const passed = Object.values(routed).filter((r) => r.teacherId === t.id);
    const open = passed.filter((r) => !r.reply).length;
    const answered = passed.filter((r) => r.reply && r.repliedAt);
    const replyHours = answered.length ? Math.round(answered.reduce((s, r) => s + (r.repliedAt! - r.at), 0) / answered.length / HOUR) : undefined;
    const lessons = shared.filter((l) => l.by === t.name).length;
    const flag = (rating !== undefined && rating < 3.5) || (result !== undefined && result < 60) || open > 0;
    return { t, rating, result, open, replyHours, lessons, periods: load(t.id), flag };
  }).sort((a, b) => Number(b.flag) - Number(a.flag) || b.open - a.open);
  return (
    <Glass className="mt-5">
      <h2 className="text-xl font-bold">How each teacher is doing</h2>
      <p className="text-sm text-soft">Ratings come from students, results from the marks teachers enter. Teachers who may need a word come first.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[15px]">
          <thead className="text-sm text-soft"><tr><th className="py-2 pr-3 font-semibold">Teacher</th><th className="pr-3 font-semibold">Periods</th><th className="pr-3 font-semibold">Student rating</th><th className="pr-3 font-semibold">Class result</th><th className="pr-3 font-semibold">Complaints open</th><th className="pr-3 font-semibold">Usual reply</th><th className="font-semibold">Lectures</th></tr></thead>
          <tbody>
            {rows.map(({ t, rating, result, open, replyHours, lessons, periods, flag }) => (
              <tr key={t.id} className="border-t border-[#dbe5f0]/80">
                <td className="py-2.5 pr-3"><span className="font-semibold">{t.name}</span>{flag && <span className="ml-2 rounded-full bg-[#fdf1d8] px-2 py-0.5 text-xs font-bold">Check in</span>}<span className="block text-xs text-soft">{t.subjects.join(", ")}</span></td>
                <td className="pr-3 tabular-nums">{periods}</td>
                <td className={`pr-3 tabular-nums ${rating !== undefined && rating < 3.5 ? "font-bold text-rose-ink" : ""}`}>{rating === undefined ? "No ratings" : `${rating} of 5`}</td>
                <td className={`pr-3 tabular-nums ${result !== undefined && result < 60 ? "font-bold text-rose-ink" : ""}`}>{result === undefined ? "None" : `${result}%`}</td>
                <td className={`pr-3 tabular-nums ${open ? "font-bold text-rose-ink" : ""}`}>{open}</td>
                <td className="pr-3">{replyHours === undefined ? "None yet" : replyHours < 1 ? "Within an hour" : `${replyHours} h`}</td>
                <td className="tabular-nums">{lessons}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Glass>
  );
}
