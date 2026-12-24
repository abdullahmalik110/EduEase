"use client";

import { ShieldAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ASPECTS } from "@/data/schools";
import { triage } from "@/lib/agent";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { SchoolAspect } from "@/lib/types";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { ReviewSummary } from "./ReviewSummary";
import { StarInput } from "./Stars";

const BLANK: Record<SchoolAspect, number> = { teaching: 0, safety: 0, cleanliness: 0, facilities: 0 };

export function ReviewsPanel({ onComplain }: { onComplain: () => void }) {
  const { state, student, dispatch } = useApp();
  const school = schoolOf(state);
  const mine = state.reviews.find((r) => r.author === student.id);
  const [ratings, setRatings] = useState(mine?.ratings ?? BLANK);
  const [comment, setComment] = useState(mine?.comment ?? "");
  const [teacherId, setTeacherId] = useState(school.courses[0]!.teacher.id);
  const [teachers, setTeachers] = useState<Record<string, { clear: number; respectful: number }>>(() =>
    Object.fromEntries(state.teacherRatings.filter((r) => r.author === student.id).map((r) => [r.teacherId, { clear: r.clear, respectful: r.respectful }])));
  const [problem, setProblem] = useState("");
  const teacher = teachers[teacherId] ?? { clear: 0, respectful: 0 };
  const serious = triage(comment).safety;

  function rateTeacher(change: Partial<typeof teacher>) {
    setTeachers({ ...teachers, [teacherId]: { ...teacher, ...change } });
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (Object.values(ratings).some((n) => n === 0)) { setProblem("Please give stars for all four parts of your school."); return; }
    setProblem("");
    const done = Object.fromEntries(Object.entries(teachers).filter(([, r]) => r.clear > 0 && r.respectful > 0));
    dispatch({ type: "review", ratings, comment, teachers: done, now: Date.now() });
  }

  return (
    <Stagger className="grid items-start gap-5 lg:grid-cols-12">
      <Glass className="lg:col-span-6">
        <h2 className="text-xl font-bold">{mine ? "Change your review" : "Review your school"}</h2>
        <p className="mt-1 text-soft">Your name is never shown. One review per term, and you can change it.</p>
        <form onSubmit={submit} className="mt-5 grid gap-6">
          <div className="grid gap-1">{(Object.keys(ASPECTS) as SchoolAspect[]).map((a) => <StarInput key={a} label={ASPECTS[a]} value={ratings[a]} onChange={(n) => setRatings({ ...ratings, [a]: n })} />)}</div>
          <div className="glass-inset rounded-3xl p-4">
            <label htmlFor="teacher" className="mb-2 block font-bold">Rate a teacher <span className="font-normal text-soft">Optional</span></label>
            <select id="teacher" value={teacherId} onChange={(e) => setTeacherId(e.target.value)} className="field">
              {school.courses.map((c) => <option key={c.id} value={c.teacher.id}>{c.teacher.name}, {c.subject}{teachers[c.teacher.id]?.clear ? " (rated)" : ""}</option>)}
            </select>
            <div className="mt-3"><StarInput label="Explains clearly" value={teacher.clear} onChange={(clear) => rateTeacher({ clear })} /><StarInput label="Treats students with respect" value={teacher.respectful} onChange={(respectful) => rateTeacher({ respectful })} /></div>
          </div>
          <div>
            <label htmlFor="review" className="mb-2 block font-bold">What should your school know? <span className="font-normal text-soft">Optional</span></label>
            <textarea id="review" rows={3} maxLength={300} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Please don't write names" className="field resize-none" />
          </div>
          {serious && (
            <div role="status" className="rounded-3xl bg-rose-tint p-4 text-[15px]">
              <p className="flex items-center gap-2 font-bold text-rose-ink"><ShieldAlert size={18} aria-hidden /> This sounds serious</p>
              <p className="mt-1">Send it as a complaint so a district officer acts on it. In danger, call 1122 or 1121.</p>
              <button type="button" onClick={onComplain} className="min-h-11 font-bold text-rose-ink underline underline-offset-4">Make a complaint</button>
            </div>
          )}
          {problem && <p role="alert" className="font-semibold text-rose-ink">{problem}</p>}
          <LiquidButton type="submit" size="lg">{mine ? "Save changes" : "Send review"}</LiquidButton>
        </form>
      </Glass>
      <ReviewSummary school={school} className="lg:col-span-6" />
    </Stagger>
  );
}
