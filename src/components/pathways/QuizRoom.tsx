"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Eye, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { COUNTED_TRIES, drawQuestions, QUIZZES, SECONDS_PER_QUESTION, type DrawnQuestion } from "@/data/quizzes";
import { formatNationalId } from "@/lib/format";
import { triesUsed } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { Quiz, SubjectId, WatchEvent, WatchKind } from "@/lib/types";
import { useWatch } from "@/lib/useWatch";
import { WARNING_LIMIT, WATCH_TEXT, warnings } from "@/lib/watch";
import { idPrefix } from "../shell/TopBar";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Sheet } from "../ui/Sheet";
import { QuizResult } from "./QuizResult";
import { SelfView } from "./SelfView";
import { SetupCheck } from "./SetupCheck";

type Stage = "setup" | "quiz" | "practice" | "result";

export function QuizRoom({ subject, onClose }: { subject?: SubjectId; onClose: () => void }) {
  // Keeps the quiz on screen while the room slides away.
  const [last, setLast] = useState(subject);
  if (subject && subject !== last) setLast(subject);
  const [leaving, setLeaving] = useState(false);
  const [guarded, setGuarded] = useState(false);
  const quiz = last && QUIZZES[last];
  const close = () => { if (guarded) setLeaving(true); else onClose(); };
  return (
    <Sheet open={!!subject} onClose={close} title={quiz ? `${quiz.subject} quiz` : "Quiz"} side="full">
      {quiz && <Room quiz={quiz} leaving={leaving} onStay={() => setLeaving(false)} onGuard={setGuarded} onClose={() => { setGuarded(false); setLeaving(false); onClose(); }} />}
    </Sheet>
  );
}

interface RoomProps { quiz: Quiz; leaving: boolean; onStay: () => void; onGuard: (on: boolean) => void; onClose: () => void }

function Room({ quiz, leaving, onStay, onGuard, onClose }: RoomProps) {
  const { state, student, dispatch } = useApp();
  const [stage, setStage] = useState<Stage>("setup");
  const [practice, setPractice] = useState(false);
  const [questions, setQuestions] = useState<DrawnQuestion[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [events, setEvents] = useState<WatchEvent[]>([]);
  const [alarm, setAlarm] = useState<WatchKind>();
  const [nudge, setNudge] = useState<WatchKind>();
  const live = useRef({ events: [] as WatchEvent[], answers: [] as number[], questions: [] as DrawnQuestion[], done: true, startedAt: 0 });
  const triesLeft = Math.max(0, COUNTED_TRIES - triesUsed(state, student.id, quiz.id));

  const onEvent = useCallback((event: WatchEvent) => {
    if (live.current.done) return;
    live.current.events = [...live.current.events, event];
    setEvents(live.current.events);
    if (event.weight >= 1) setAlarm(event.kind);
    else if (event.weight > 0) setNudge(event.kind);
  }, []);
  const watch = useWatch(onEvent);

  const seen = useMemo(() => state.quizChecks.filter((c) => c.studentId === student.id && c.subject === quiz.id).flatMap((c) => c.questions), [state.quizChecks, student.id, quiz.id]);

  function reset(next: DrawnQuestion[], done: boolean) {
    live.current = { events: [], answers: [], questions: next, done, startedAt: performance.now() };
    setQuestions(next); setAnswers([]); setEvents([]); setAlarm(undefined); setNudge(undefined);
  }
  async function start() {
    try { await document.documentElement.requestFullscreen(); } catch { /* iPhones have no full screen for pages. The other checks still run. */ }
    reset(drawQuestions(quiz, seen), false);
    setPractice(false);
    setStage("quiz");
    onGuard(true);
    watch.begin();
  }
  function practise() {
    watch.close();
    reset(drawQuestions(quiz, []), true);
    setPractice(true);
    setStage("practice");
  }

  const { close: stopWatch } = watch;
  const finish = useCallback((stopped: boolean) => {
    const now = live.current;
    if (now.done) return;
    now.done = true;
    const correct = now.questions.filter((q, i) => now.answers[i] === q.answer).length;
    stopWatch();
    onGuard(false);
    onStay();
    setAlarm(undefined);
    setNudge(undefined);
    // After the watch stops, so leaving full screen here is not a warning.
    setTimeout(() => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); }, 150);
    dispatch({ type: "quiz-finish", subject: quiz.id, correct, total: now.questions.length, questions: now.questions.map((q) => q.prompt), events: now.events, stopped, now: Date.now() });
    setStage("result");
  }, [dispatch, onGuard, onStay, quiz.id, stopWatch]);

  const score = warnings(events);
  useEffect(() => {
    if (stage !== "quiz") return;
    const dead = watch.stream?.getTracks().some((t) => t.readyState === "ended");
    if (score >= WARNING_LIMIT || (dead && (alarm === "camera" || alarm === "microphone"))) finish(true);
  }, [stage, score, alarm, watch.stream, finish]);
  useEffect(() => {
    if (!nudge) return;
    const timer = setTimeout(() => setNudge(undefined), 4500);
    return () => clearTimeout(timer);
  }, [nudge, events.length]);

  const answer = useCallback((choice: number, seconds: number) => {
    const now = live.current;
    now.answers = [...now.answers, choice];
    setAnswers(now.answers);
    if (choice >= 0 && seconds < 2 && !now.done) {
      now.events = [...now.events, { kind: "fast", second: Math.round((performance.now() - now.startedAt) / 1000), weight: 0 }];
      setEvents(now.events);
    }
    if (now.answers.length === now.questions.length) { if (now.done) setStage("result"); else finish(false); }
  }, [finish]);

  async function resume() {
    if (document.fullscreenEnabled && !document.fullscreenElement) { try { await document.documentElement.requestFullscreen(); } catch { return; } }
    setAlarm(undefined);
  }

  if (stage === "setup") return <SetupCheck watch={watch} triesLeft={triesLeft} onStart={() => void start()} onPractise={practise} />;
  if (stage === "result") {
    return <QuizResult quiz={quiz} questions={questions} answers={answers} practice={practice} check={practice ? undefined : state.quizChecks[0]} triesLeft={triesLeft} onAgain={() => { watch.close(); setStage("setup"); }} onClose={onClose} />;
  }
  const index = answers.length;
  const question = questions[index];
  if (!question) return null;
  const guarded = stage === "quiz";
  return (
    <div className="relative select-none">
      {guarded && (
        <>
          <p aria-hidden className="pointer-events-none absolute inset-0 -z-1 flex -rotate-12 flex-wrap content-around justify-around gap-10 overflow-hidden font-mono text-lg text-ink/6">{Array.from({ length: 12 }, (_, i) => <span key={i}>{idPrefix(student)}-{formatNationalId(student.nationalId)}</span>)}</p>
          <div className="mb-5 flex items-center gap-4">
            <SelfView stream={watch.stream} className="h-18 w-24 rounded-2xl ring-2 ring-white" />
            <div className="min-w-0 flex-1"><p className="flex items-center gap-2 font-bold"><Eye size={17} className="text-leaf" aria-hidden /> Supervised</p><p className="text-sm text-soft">Look at the screen and work alone</p>
              <Pill tone={score === 0 ? "leaf" : score < 2 ? "amber" : "rose"} className="mt-1.5 tabular-nums">{score} of {WARNING_LIMIT} warnings</Pill></div>
          </div>
        </>
      )}
      <Question key={question.prompt} question={question} index={index} total={questions.length} practice={!guarded} onAnswer={answer} />
      <AnimatePresence>
        {nudge && !alarm && <motion.p role="alert" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={SETTLE} className="glass fixed inset-x-4 bottom-6 z-10 mx-auto max-w-md rounded-3xl bg-amber-tint/95! p-4 text-center font-bold text-amber-ink">{WATCH_TEXT[nudge].now}</motion.p>}
        {guarded && (alarm || leaving) && (
          <motion.div key="cover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-20 grid place-items-center bg-[#eaf1f9] p-6">
            <motion.div role="alertdialog" aria-modal="true" aria-label="Quiz covered" initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} transition={SETTLE} className="glass max-w-md rounded-[32px] p-7 text-center">
              {leaving && !alarm ? (
                <>
                  <h3 className="text-2xl font-extrabold">Stop this quiz?</h3>
                  <p className="mt-2 text-soft">It uses one of your counted tries, and your teacher will see that you stopped.</p>
                  <div className="mt-6 flex flex-wrap gap-3"><LiquidButton className="flex-auto" autoFocus onClick={onStay}>Keep going</LiquidButton><LiquidButton tone="clear" className="flex-auto" onClick={() => finish(true)}>Stop the quiz</LiquidButton></div>
                </>
              ) : (
                <>
                  <h3 className="text-2xl font-extrabold">Warning {score} of {WARNING_LIMIT}</h3>
                  <p className="mt-2 text-lg">{WATCH_TEXT[alarm!].now}</p>
                  <p className="mt-2 text-soft">The timer is still running.</p>
                  <LiquidButton size="lg" autoFocus className="mt-6 w-full" onClick={() => void resume()}>Go on with the quiz</LiquidButton>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface QuestionProps { question: DrawnQuestion; index: number; total: number; practice: boolean; onAnswer: (choice: number, seconds: number) => void }

function Question({ question, index, total, practice, onAnswer }: QuestionProps) {
  const [picked, setPicked] = useState<number>();
  const [left, setLeft] = useState(SECONDS_PER_QUESTION);
  const [startedAt] = useState(() => performance.now());
  const next = useRef<HTMLButtonElement>(null);
  const choice = useRef(-1);
  const sent = useRef(false);
  const shown = practice && picked !== undefined;

  const send = useCallback(() => {
    if (sent.current) return;
    sent.current = true;
    onAnswer(choice.current, (performance.now() - startedAt) / 1000);
  }, [onAnswer, startedAt]);
  useEffect(() => {
    if (practice) return;
    const timer = setInterval(() => {
      const remaining = SECONDS_PER_QUESTION - (performance.now() - startedAt) / 1000;
      setLeft(Math.max(0, Math.ceil(remaining)));
      if (remaining <= 0) send();
    }, 250);
    return () => clearInterval(timer);
  }, [practice, startedAt, send]);
  useEffect(() => { if (shown) next.current?.focus({ preventScroll: true }); }, [shown]);

  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={SETTLE}>
      <div className="flex items-center justify-between gap-4 text-sm font-semibold text-soft"><span>Question {index + 1} of {total}. {question.topic}</span>{!practice && <span role="timer" className={`text-xl font-extrabold tabular-nums ${left <= 10 ? "text-rose-ink" : "text-ink"}`}><span className="sr-only">Seconds left </span>{left}</span>}</div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#dfe8f3]"><div className={`h-full rounded-full transition-[width] duration-300 ${left <= 10 && !practice ? "bg-[#d4525f]" : "bg-leaf"}`} style={{ width: `${practice ? ((index + 1) / total) * 100 : (left / SECONDS_PER_QUESTION) * 100}%` }} /></div>
      <h3 className="mt-6 text-2xl leading-snug font-bold sm:text-3xl">{question.prompt}</h3>
      <div role="group" aria-label="Options" className="mt-6 grid gap-3">
        {question.order.map((i) => {
          const right = shown && i === question.answer;
          const wrong = shown && i === picked && !right;
          const chosen = !practice && i === picked;
          return (
            <motion.button key={i} type="button" disabled={shown} aria-pressed={picked === i} onClick={() => { setPicked(i); choice.current = i; }}
              whileHover={shown ? undefined : { scale: 1.015 }} whileTap={{ scaleX: 1.03, scaleY: 0.94 }}
              animate={right ? { scale: [1, 1.04, 1] } : wrong ? { x: [0, -8, 8, -4, 0] } : { scale: 1 }} transition={right || wrong ? { duration: 0.4 } : LIQUID}
              className={`flex min-h-14 items-center gap-3 rounded-[28px] px-5 py-2 text-left font-semibold ${right ? "bg-mint text-leaf-deep ring-2 ring-leaf" : wrong ? "bg-rose-tint text-rose-ink ring-2 ring-[#e08a94]" : chosen ? "liquid-leaf" : "liquid-clear"} ${shown && !right && !wrong ? "opacity-55" : ""}`}>
              <span className="flex-1">{question.options[i]}</span>
              {(right || chosen) && <Check size={20} aria-hidden />}{wrong && <X size={20} aria-hidden />}
              {right && <span className="sr-only">Right answer</span>}{wrong && <span className="sr-only">Your answer</span>}
            </motion.button>
          );
        })}
      </div>
      {shown && <motion.p role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={SETTLE} className="mt-5 rounded-3xl bg-sky-tint/70 p-4"><strong>{picked === question.answer ? "Right. " : "Not quite. "}</strong>{question.why}</motion.p>}
      <LiquidButton ref={next} size="lg" className="mt-5 w-full" disabled={picked === undefined} onClick={send}>{index === total - 1 ? "See my result" : "Next question"} <ArrowRight size={18} aria-hidden /></LiquidButton>
    </motion.div>
  );
}
