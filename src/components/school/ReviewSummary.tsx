"use client";

import { ASPECTS, MIN_REVIEWS } from "@/data/schools";
import { formatAgo } from "@/lib/format";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import type { School, SchoolAspect } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Bar } from "../ui/Bar";
import { Glass } from "../ui/Glass";
import { StarScore } from "./Stars";

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

export function ReviewSummary({ school, className = "" }: { school: School; className?: string }) {
  const t = useT();
  const { state } = useApp();
  const now = useNow();
  const reviews = state.reviews.filter((r) => r.schoolId === school.id);
  if (reviews.length < MIN_REVIEWS) return <Glass className={className}><p className="text-soft">Ratings appear once {MIN_REVIEWS} students have answered.</p></Glass>;
  const aspects = (Object.keys(ASPECTS) as SchoolAspect[]).map((a) => ({ id: a, label: ASPECTS[a], score: mean(reviews.map((r) => r.ratings[a])) }));
  return (
    <Glass className={className}>
      <div className="flex items-end justify-between gap-4">
        <div><h2 className="text-xl font-bold">{t("What students say")}</h2><p className="text-soft">{reviews.length} reviews this term, all without names</p></div>
        <p className="text-5xl font-extrabold tracking-tight">{mean(aspects.map((a) => a.score)).toFixed(1)}<span className="text-lg font-bold text-soft"> of 5</span></p>
      </div>
      <ul className="mt-5 grid gap-4">
        {aspects.map((a) => <li key={a.id}><p className="mb-1.5 flex justify-between text-[15px] font-semibold">{a.label}<span className="tabular-nums">{a.score.toFixed(1)}</span></p><Bar value={a.score / 5} label={a.label} /></li>)}
      </ul>
      <h3 className="mt-7 font-bold">Teachers</h3>
      <ul className="mt-1">
        {school.courses.map((c) => {
          const rows = state.teacherRatings.filter((r) => r.teacherId === c.teacher.id);
          return (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[#dbe5f0]/80 py-2.5 last:border-0">
              <span><span className="block text-[15px] font-semibold">{c.teacher.name}</span><span className="text-sm text-soft">{c.subject}</span></span>
              {rows.length >= MIN_REVIEWS
                ? <span className="flex gap-5 text-sm text-soft"><span>Clear <StarScore label="Explains clearly" value={mean(rows.map((r) => r.clear))} /></span><span>Respectful <StarScore label="Respectful" value={mean(rows.map((r) => r.respectful))} /></span></span>
                : <span className="text-sm text-soft">Not enough ratings yet</span>}
            </li>
          );
        })}
      </ul>
      <h3 className="mt-7 font-bold">Comments</h3>
      <ul className="mt-2 grid gap-3">
        {reviews.filter((r) => r.comment).map((r) => <li key={r.id} className="glass-inset rounded-3xl p-4"><p className="text-[15px]">{r.comment}</p><p className="mt-1 text-sm text-soft">A student, {formatAgo(r.at, now)}</p></li>)}
      </ul>
    </Glass>
  );
}
