"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { QUIZZES } from "@/data/quizzes";
import { formatAgo } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { QuizCheck } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { WatchLog } from "../pathways/WatchLog";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Pill, type PillTone } from "../ui/Pill";

const STATUS: Record<QuizCheck["status"], { label: string; tone: PillTone }> = {
  held: { label: "Needs your decision", tone: "amber" }, clear: { label: "Counted", tone: "leaf" },
  accepted: { label: "Accepted by a teacher", tone: "leaf" }, retake: { label: "Retake given", tone: "sky" },
};

export function QuizChecksView() {
  const { state, dispatch } = useApp();
  const now = useNow();
  const school = schoolOf(state);
  const rows = state.quizChecks.filter((c) => state.students[c.studentId].schoolId === school.id).sort((a, b) => Number(b.status === "held") - Number(a.status === "held") || b.at - a.at);
  return (
    <>
      <h1 className="text-[32px] leading-tight font-extrabold sm:text-4xl">Quiz checks</h1>
      <p className="mt-1 max-w-2xl text-lg text-soft">A warning is a sign, not proof. Talk to the student before you decide. No pictures or sound are kept.</p>
      {rows.length === 0 && <p className="glass mt-6 max-w-2xl rounded-[28px] p-6 text-soft">No supervised quizzes yet. They appear here when a student in your class finishes one.</p>}
      <ul className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <AnimatePresence initial={false}>
          {rows.map((c) => (
            <motion.li layout key={c.id} transition={SETTLE} className="glass rounded-[28px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-extrabold">{state.students[c.studentId].name}</h2><Pill tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Pill></div>
              <p className="text-soft">{QUIZZES[c.subject].subject}, {formatAgo(c.at, now)}</p>
              <p className="mt-2 font-bold">{c.correct} of {c.total} right{c.stopped ? ", stopped early" : ""}{c.points > 0 && `, ${c.points} points`}</p>
              <WatchLog events={c.events} />
              {c.status === "held" && (
                <div className="mt-4 flex flex-wrap gap-3">
                  <LiquidButton size="sm" className="flex-auto" onClick={() => dispatch({ type: "check-accept", id: c.id, now: Date.now() })}><Check size={17} strokeWidth={3} aria-hidden /> Accept the score</LiquidButton>
                  <LiquidButton size="sm" tone="clear" className="flex-auto" onClick={() => dispatch({ type: "check-retake", id: c.id })}><RotateCcw size={16} aria-hidden /> Give a retake</LiquidButton>
                </div>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
