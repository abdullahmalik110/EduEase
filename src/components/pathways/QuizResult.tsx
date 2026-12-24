"use client";

import { motion } from "framer-motion";
import type { DrawnQuestion } from "@/data/quizzes";
import { formatNumber } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { Quiz, QuizCheck } from "@/lib/types";
import { Confetti } from "../ui/Confetti";
import { CountUp } from "../ui/CountUp";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { ProgressRing } from "../ui/ProgressRing";
import { WatchLog } from "./WatchLog";

interface Props { quiz: Quiz; questions: DrawnQuestion[]; answers: number[]; practice: boolean; check?: QuizCheck; triesLeft: number; onAgain: () => void; onClose: () => void }

export function QuizResult({ quiz, questions, answers, practice, check, triesLeft, onAgain, onClose }: Props) {
  const { balance } = useApp();
  const total = questions.length;
  const correct = questions.filter((q, i) => answers[i] === q.answer).length;
  const weak = questions.filter((q, i) => i < answers.length && answers[i] !== q.answer);
  const held = check?.status === "held";
  const points = check?.points ?? 0;
  const [title, text] = held ? ["Your teacher will decide", "The quiz stopped or had too many warnings, so no points are added yet. A person looks at it, not a computer."]
    : practice ? ["Good practice", `Practice earns no points. ${triesLeft ? "Take the supervised quiz when you are ready." : ""}`]
    : points > 0 ? ["", `Added to your ledger. You now have ${formatNumber(balance)}.`] : ["No new points", "A second try adds points only when you beat your best score."];
  return (
    <div className="relative grid justify-items-center gap-5 pt-4 text-center">
      {points > 0 && <Confetti />}
      <motion.div initial={{ scale: 0.4, rotate: -14 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...LIQUID, stiffness: 260, damping: 12 }}>
        <ProgressRing value={correct / total} label={`${correct} of ${total} correct`}><p className="text-5xl font-extrabold">{correct}<span className="text-2xl text-soft">/{total}</span></p></ProgressRing>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 24, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...LIQUID, delay: 0.25 }} role="status" className="max-w-md">
        <p className={`text-3xl font-extrabold ${held ? "text-amber-ink" : "text-leaf"}`}>{points > 0 ? <>+<CountUp from={0} value={points} /> Merit Points</> : title}</p>
        <p className="mt-1 text-soft">{text}</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SETTLE, delay: 0.45 }} className="grid w-full gap-4 text-left">
        {check && <section className="glass-inset rounded-3xl p-5"><h3 className="font-bold">Supervision report</h3><WatchLog events={check.events} /></section>}
        {!held && (
          <section className="glass-inset rounded-3xl p-5">
            <h3 className="font-bold">{weak.length ? "Practise these next" : "No weak topics here"}</h3>
            {weak.length ? <ul className="mt-2 grid gap-2">{weak.map((q) => <li key={q.prompt} className="text-[15px]"><strong>{q.topic}.</strong> <span className="text-soft">{q.why}</span></li>)}</ul> : <p className="mt-1 text-soft">{practice ? `You know this part of ${quiz.subject}.` : "Your signed result is now on your Verified CV."}</p>}
          </section>
        )}
      </motion.div>
      <div className="flex w-full flex-wrap gap-3">
        <LiquidButton tone="clear" className="flex-auto" onClick={onAgain}>Take another quiz</LiquidButton>
        <LiquidButton className="flex-auto" onClick={onClose}>Done</LiquidButton>
      </div>
    </div>
  );
}
