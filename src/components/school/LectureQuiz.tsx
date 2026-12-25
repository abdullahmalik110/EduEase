"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { lectureScores, scoreLecture, type Lecture } from "@/lib/lectures";
import { useApp } from "@/lib/store";
import { LiquidButton } from "../ui/LiquidButton";

/** The teacher's short check after a lecture. The best score is kept for the teacher to see. */
export function LectureQuiz({ lecture }: { lecture: Lecture }) {
  const { student } = useApp();
  const qs = lecture.questions ?? [];
  const best = lectureScores.use()[lecture.id]?.[student.id];
  const [picks, setPicks] = useState<number[]>([]);
  const [shown, setShown] = useState<number>();
  if (qs.length === 0) return null;
  const all = picks.filter((p) => p !== undefined).length === qs.length;
  return (
    <div className="mt-4 rounded-2xl bg-mint/50 p-4">
      <p className="font-bold">Quick check, {qs.length} questions{best ? ` · your best ${best.got} of ${best.of}` : ""}</p>
      <ol className="mt-2 grid gap-3">
        {qs.map((q, i) => (
          <li key={q.q}>
            <fieldset>
              <legend className="font-semibold" dir="auto">{i + 1}. {q.q}</legend>
              <div className="mt-1 flex flex-wrap gap-2">
                {q.options.map((o, k) => {
                  const on = picks[i] === k;
                  const mark = shown !== undefined && on ? (k === q.answer ? "right" : "wrong") : undefined;
                  return (
                    <label key={o} className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[15px] ${on ? "bg-leaf text-white" : "bg-white/80"} ${mark === "wrong" ? "bg-[#d4525f]!" : ""}`}>
                      <input type="radio" className="sr-only" name={`${lecture.id}-${i}`} checked={on} onChange={() => { const n = [...picks]; n[i] = k; setPicks(n); setShown(undefined); }} />
                      {mark === "right" && <Check size={14} aria-hidden />}{mark === "wrong" && <X size={14} aria-hidden />}<span dir="auto">{o}</span>
                    </label>
                  );
                })}
              </div>
              {shown !== undefined && picks[i] !== q.answer && <p className="mt-1 text-sm text-soft">Right answer: {q.options[q.answer]}</p>}
            </fieldset>
          </li>
        ))}
      </ol>
      <LiquidButton size="sm" className="mt-3" disabled={!all} onClick={() => setShown(scoreLecture(lecture, student.id, picks))}>Check my answers</LiquidButton>
      {shown !== undefined && <p className="mt-2 font-bold" role="status">{shown} of {qs.length} right</p>}
    </div>
  );
}
