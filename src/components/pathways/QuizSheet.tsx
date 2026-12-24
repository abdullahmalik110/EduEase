"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { QUIZZES, quizPoints } from "@/data/quizzes";
import { useApp } from "@/lib/store";
import type { Quiz, SubjectId } from "@/lib/types";
import { Confetti } from "../ui/Confetti";
import { CountUp } from "../ui/CountUp";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { ProgressRing } from "../ui/ProgressRing";
import { Sheet } from "../ui/Sheet";

export function QuizSheet({ subject, onClose }: { subject?: SubjectId; onClose: () => void }) {
  const [attempt, setAttempt] = useState(0);
  // Keeps the quiz on screen while the sheet slides away.
  const [last, setLast] = useState(subject);
  if (subject && subject !== last) setLast(subject);
  const quiz = last && QUIZZES[last];
  return (
    <Sheet open={!!subject} onClose={onClose} title={quiz ? `${quiz.subject} quiz` : "Quiz"}>
      {quiz && <Play key={attempt} quiz={quiz} onRetry={() => setAttempt(attempt + 1)} onClose={onClose} />}
    </Sheet>
  );
}

function Play({ quiz, onRetry, onClose }: { quiz: Quiz; onRetry: () => void; onClose: () => void }) {
  const { dispatch, state, student } = useApp();
  const [best] = useState(state.quizBest[student.id][quiz.id]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  const question = quiz.questions[index];
  const picked = answers[index];
  const correct = answers.filter((a, i) => a === quiz.questions[i]?.answer).length;

  useEffect(() => { if (picked !== undefined) next.current?.focus({ preventScroll: true }); }, [picked]);

  function advance() {
    if (index === quiz.questions.length - 1) dispatch({ type: "quiz", subject: quiz.id, correct, now: Date.now() });
    setIndex(index + 1);
  }

  if (!question) {
    const gained = Math.max(0, quizPoints(correct) - (best === undefined ? 0 : quizPoints(best)));
    return <Result quiz={quiz} answers={answers} correct={correct} gained={gained} retake={best !== undefined} onRetry={onRetry} onClose={onClose} />;
  }

  return (
    <>
      <div className="flex gap-1.5" role="img" aria-label={`Question ${index + 1} of ${quiz.questions.length}`}>
        {quiz.questions.map((q, i) => (
          <span key={q.topic} className="h-2 flex-1 overflow-hidden rounded-full bg-[#dfe8f3]">
            {i < answers.length && <motion.span initial={{ width: 0 }} animate={{ width: "100%" }} transition={SETTLE} className={`block h-full rounded-full ${answers[i] === q.answer ? "bg-leaf" : "bg-[#e08a94]"}`} />}
          </span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={index} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30, transition: { duration: 0.12 } }} transition={SETTLE} className="pt-5">
          <p className="text-sm font-semibold text-soft">{question.topic}</p>
          <h3 className="mt-1 text-2xl leading-snug font-bold">{question.prompt}</h3>
          <div className="mt-5 grid gap-3">
            {question.options.map((option, i) => {
              const shown = picked !== undefined;
              const right = shown && i === question.answer;
              const wrong = shown && i === picked && !right;
              return (
                <motion.button key={option} type="button" disabled={shown} onClick={() => setAnswers([...answers, i])}
                  whileHover={shown ? undefined : { scale: 1.015 }} whileTap={{ scaleX: 1.03, scaleY: 0.94 }}
                  animate={right ? { scale: [1, 1.04, 1] } : wrong ? { x: [0, -8, 8, -4, 0] } : { scale: 1 }} transition={right || wrong ? { duration: 0.4 } : LIQUID}
                  className={`flex min-h-14 items-center gap-3 rounded-full px-5 text-left font-semibold ${right ? "bg-mint text-leaf-deep ring-2 ring-leaf" : wrong ? "bg-rose-tint text-rose-ink ring-2 ring-[#e08a94]" : "liquid-clear"} ${shown && !right && !wrong ? "opacity-55" : ""}`}>
                  <span className="flex-1">{option}</span>
                  {right && <><Check size={20} aria-hidden /><span className="sr-only">Right answer</span></>}{wrong && <><X size={20} aria-hidden /><span className="sr-only">Your answer</span></>}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence>
            {picked !== undefined && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={SETTLE} className="mt-5">
                <p role="status" className="rounded-3xl bg-sky-tint/70 p-4"><strong>{picked === question.answer ? "Right. " : "Not quite. "}</strong>{question.why}</p>
                <LiquidButton ref={next} size="lg" className="mt-4 w-full" onClick={advance}>{index === quiz.questions.length - 1 ? "See my result" : "Next question"} <ArrowRight size={18} aria-hidden /></LiquidButton>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Result({ quiz, answers, correct, gained, retake, onRetry, onClose }: { quiz: Quiz; answers: number[]; correct: number; gained: number; retake: boolean; onRetry: () => void; onClose: () => void }) {
  const { balance } = useApp();
  const total = quiz.questions.length;
  const weak = quiz.questions.filter((q, i) => answers[i] !== q.answer);
  return (
    <div className="grid justify-items-center gap-5 pt-4 text-center">
      {gained > 0 && <Confetti />}
      <motion.div initial={{ scale: 0.4, rotate: -14 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...LIQUID, stiffness: 260, damping: 12 }}>
        <ProgressRing value={correct / total} label={`${correct} of ${total} correct`}><p className="text-5xl font-extrabold">{correct}<span className="text-2xl text-soft">/{total}</span></p></ProgressRing>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 24, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...LIQUID, delay: 0.25 }} role="status">
        <p className="text-3xl font-extrabold text-leaf">{gained > 0 ? <>+<CountUp from={0} value={gained} /> Merit Points</> : "Good practice"}</p>
        <p className="mt-1 text-soft">{gained > 0 ? `Added to your ledger. You now have ${balance.toLocaleString("en-PK")}.` : retake ? "A retake adds points only when you beat your best score." : "Read the notes below and try again."}</p>
      </motion.div>
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SETTLE, delay: 0.45 }} className="glass-inset w-full rounded-3xl p-5 text-left">
        <h3 className="font-bold">{weak.length ? "Practise these next" : "No weak topics here"}</h3>
        {weak.length ? <ul className="mt-2 grid gap-2">{weak.map((q) => <li key={q.topic} className="text-[15px]"><strong>{q.topic}.</strong> <span className="text-soft">{q.why}</span></li>)}</ul> : <p className="mt-1 text-soft">Your signed result is now on your Verified CV.</p>}
      </motion.section>
      <div className="flex w-full flex-wrap gap-3">
        <LiquidButton tone="clear" className="flex-1" onClick={onRetry}>Try again</LiquidButton>
        <LiquidButton className="flex-1" onClick={onClose}>Done</LiquidButton>
      </div>
    </div>
  );
}
