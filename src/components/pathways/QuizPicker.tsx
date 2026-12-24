"use client";

import { motion } from "framer-motion";
import { Atom, Dna, FlaskConical, Sigma, Star, Zap } from "lucide-react";
import { useState } from "react";
import { BONUS_FROM, QUESTIONS_PER_QUIZ, QUIZZES, quizPoints } from "@/data/quizzes";
import { useApp } from "@/lib/store";
import type { SubjectId } from "@/lib/types";
import { Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { rise } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { QuizRoom } from "./QuizRoom";

const LOOK: Record<SubjectId, { Icon: typeof Atom; tint: string }> = {
  physics9: { Icon: Atom, tint: "from-sky-tint to-white text-[#0d4f86]" },
  maths9: { Icon: Sigma, tint: "from-lilac to-white text-iris" },
  chemistry9: { Icon: FlaskConical, tint: "from-mint to-white text-leaf" },
  biology12: { Icon: Dna, tint: "from-mint to-white text-leaf" },
  physics12: { Icon: Zap, tint: "from-sky-tint to-white text-[#0d4f86]" },
};

export function QuizPicker() {
  const { state, student } = useApp();
  const [open, setOpen] = useState<SubjectId>();
  const band = student.classLevel >= 11 ? 12 : 9;
  return (
    <>
      <p className="max-w-2xl text-lg text-soft">Five questions from your syllabus, with the camera and microphone on so every point is earned fairly. Each right answer is {state.pointRules.quizRight} points, with {state.pointRules.quizBonus} extra for {BONUS_FROM} or more.</p>
      <Stagger className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Object.values(QUIZZES).filter((q) => q.classLevel === band).map((q) => {
          const { Icon, tint } = LOOK[q.id];
          const best = state.quizBest[student.id][q.id];
          return (
            <motion.article key={q.id} variants={rise} className="glass flex flex-col overflow-hidden rounded-[28px]">
              <div className={`grid h-36 place-items-center bg-linear-to-br ${tint}`}><Icon size={64} strokeWidth={1.4} aria-hidden /></div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-2xl font-extrabold">{q.subject}</h2>
                <p className="text-soft">{q.scope}</p>
                <p className="mt-3 mb-5 text-sm text-soft">{[...new Set(q.questions.map((x) => x.topic))].join(", ")}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                  {best === undefined ? <Pill tone="leaf"><Star size={13} fill="currentColor" aria-hidden />Up to {quizPoints(QUESTIONS_PER_QUIZ, state.pointRules)}</Pill> : <Pill tone="sky">Best {best} of {QUESTIONS_PER_QUIZ}</Pill>}
                  <LiquidButton size="sm" aria-label={`${best === undefined ? "Start" : "Retake"} the ${q.subject} quiz`} onClick={() => setOpen(q.id)}>{best === undefined ? "Start quiz" : "Try again"}</LiquidButton>
                </div>
              </div>
            </motion.article>
          );
        })}
      </Stagger>
      <QuizRoom subject={open} onClose={() => setOpen(undefined)} />
    </>
  );
}
