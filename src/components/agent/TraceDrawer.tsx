"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, CircleAlert, EyeOff, LoaderCircle, Lock, Phone, UserRoundCheck, Volume2, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { programmeById } from "@/data/mockData";
import { runDone } from "@/lib/agent";
import { useLang, useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { canSpeak, speak, stopSpeaking, voicesReady } from "@/lib/voice";
import type { AgentRun, AgentStage, StudentView, TraceLine } from "@/lib/types";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { Pill, type PillTone } from "../ui/Pill";
import { Sheet } from "../ui/Sheet";
import { Orb } from "./Orb";

type Phase = "waiting" | "running" | "done";

export function TraceDrawer() {
  const { state, dispatch } = useApp();
  const { run } = state;
  // Keeps the last run on screen while the drawer slides away.
  const [last, setLast] = useState(run);
  if (run && run !== last) setLast(run);
  return (
    <Sheet open={!!run} onClose={() => dispatch({ type: "run-close" })} title="What I'm doing" side="drawer"
      footer={last && !runDone(last) ? <LiquidButton tone="clear" className="w-full" onClick={() => dispatch({ type: "run-skip" })}>Skip to the result</LiquidButton> : undefined}>
      {last && <Trace run={last} />}
    </Sheet>
  );
}

function Trace({ run }: { run: AgentRun }) {
  const done = runDone(run);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [run.cursor]);
  let before = 0;
  return (
    <>
      <div className="flex items-center gap-4 rounded-3xl bg-white/70 p-4">
        <Orb size={56} busy={!done} />
        <p className="min-w-0 flex-1 text-[15px] font-semibold"><Masked text={run.request} /></p>
      </div>
      <ol className="mt-5">
        {run.stages.map((stage, i) => {
          const shown = Math.min(stage.lines.length, Math.max(0, run.cursor - before));
          const started = run.cursor >= before;
          before += stage.lines.length;
          const phase: Phase = shown === stage.lines.length ? "done" : started ? "running" : "waiting";
          return <Stage key={stage.id} stage={stage} shown={shown} phase={phase} last={i === run.stages.length - 1} />;
        })}
      </ol>
      {done && <Outcome run={run} />}
      <div ref={end} className="h-1" />
    </>
  );
}

function Stage({ stage, shown, phase, last }: { stage: AgentStage; shown: number; phase: Phase; last: boolean }) {
  const human = phase === "done" && stage.escalated;
  const pill: { tone: PillTone; text: string } = phase === "waiting" ? { tone: "plain", text: "Waiting" } : phase === "running" ? { tone: "sky", text: "Working" } : { tone: human ? "amber" : "leaf", text: stage.outcome };
  return (
    <li className="relative pb-6 pl-12">
      {!last && <span aria-hidden className="absolute top-9 bottom-0 left-[17px] w-1 overflow-hidden rounded bg-[#d6e1ee]"><motion.span className="block w-full bg-leaf" initial={{ height: 0 }} animate={{ height: phase === "done" ? "100%" : "0%" }} transition={{ duration: 0.4 }} /></span>}
      <motion.span aria-hidden animate={{ scale: phase === "running" ? [1, 1.1, 1] : 1 }} transition={phase === "running" ? { duration: 1.1, repeat: Infinity } : LIQUID}
        className={`absolute top-0 left-0 grid size-9 place-items-center rounded-full ${phase === "waiting" ? "bg-[#e3ebf5] text-soft" : phase === "running" ? "bg-sky-tint text-[#0d4f86]" : human ? "bg-amber-tint text-amber-ink" : "liquid-leaf"}`}>
        {phase === "running" ? <LoaderCircle size={18} className="animate-spin" /> : phase === "waiting" ? <Lock size={14} /> : human ? <UserRoundCheck size={18} /> : <Check size={18} strokeWidth={3} />}
      </motion.span>
      <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className={`font-bold ${phase === "waiting" ? "text-soft" : ""}`}>{stage.name}</h3>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={pill.text} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.08 } }} transition={LIQUID}><Pill tone={pill.tone}>{pill.text}</Pill></motion.span>
        </AnimatePresence>
      </div>
      <ul className="mt-1 grid gap-2">{stage.lines.slice(0, shown).map((l) => <Line key={l.text} line={l} />)}</ul>
    </li>
  );
}

const TONE = {
  info: { Icon: ChevronRight, colour: "text-soft" }, good: { Icon: Check, colour: "text-leaf" },
  warn: { Icon: CircleAlert, colour: "text-amber-ink" }, mask: { Icon: EyeOff, colour: "text-iris" },
};

function Line({ line }: { line: TraceLine }) {
  const { Icon, colour } = TONE[line.tone];
  return (
    <motion.li initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={SETTLE} className="flex gap-2 text-[15px] leading-snug">
      <Icon size={16} strokeWidth={2.6} className={`mt-0.5 shrink-0 ${colour}`} aria-hidden /><span className="min-w-0"><Masked text={line.text} /></span>
    </motion.li>
  );
}

/** Draws masked parts of a request as sealed tags. */
function Masked({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\])/).map((part, i) => part.startsWith("[")
    ? <span key={i} className="mx-0.5 inline-flex items-center gap-1 rounded-lg bg-lilac px-1.5 py-0.5 align-baseline font-mono text-[13px] font-semibold text-[#473a9e]"><Lock size={11} aria-hidden /><span className="sr-only">hidden, </span>{part.slice(1, -1)}</span>
    : part);
}

function Outcome({ run }: { run: AgentRun }) {
  const { dispatch, apply } = useApp();
  const go = (view: StudentView) => { dispatch({ type: "run-close" }); dispatch({ type: "view", view }); };
  const listed = [...run.matches.map((id) => ({ id, ok: true })), ...run.nearMisses.map((id) => ({ id, ok: false }))];
  const filed = run.newCase ?? run.existingCaseId;
  return (
    <motion.section initial={{ opacity: 0, y: 26, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={SETTLE} className="glass-inset rounded-[28px] bg-white/85! p-5" role="status">
      <Answer run={run} />
      {run.safety && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[["1122", "Rescue"], ["1121", "Child protection"]].map(([n, label]) => <a key={n} href={`tel:${n}`} className="flex min-h-14 items-center gap-3 rounded-3xl bg-rose-tint px-4 font-bold text-rose-ink"><Phone size={18} aria-hidden /><span>{n}<span className="block text-xs font-semibold">{label}</span></span></a>)}
        </div>
      )}
      {filed && (
        <LiquidButton className="mt-4 w-full" onClick={() => go("passport")}>See it on my profile</LiquidButton>
      )}
      {listed.length > 0 && (
        <>
          {filed && <p className="mt-5 text-sm font-bold">You may also like</p>}
          <ul className="mt-3 grid gap-3">
            {listed.map(({ id, ok }) => {
              const p = programmeById(id)!;
              return (
                <li key={id} className="glass-inset flex flex-wrap items-center gap-3 rounded-3xl p-4">
                  <div className="min-w-40 flex-1"><p className="font-bold">{p.title}</p><p className="text-sm text-soft">{p.award}</p></div>
                  {ok ? <LiquidButton size="sm" aria-label={`Apply for ${p.title}`} onClick={() => { dispatch({ type: "run-close" }); apply(id); }}><Zap size={15} fill="currentColor" aria-hidden /> Apply</LiquidButton> : <Pill>One step away</Pill>}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {run.suggestView && <LiquidButton className="mt-4 w-full" onClick={() => go(run.suggestView!)}>{{ support: "Open Support", school: "Open School", pathways: "Open Pathways", passport: "Open Profile", rewards: "Open Rewards", companion: "Open Ask AI", programmes: "Open Programs", settings: "Open Settings" }[run.suggestView]}</LiquidButton>}
    </motion.section>
  );
}

/** The answer in Urdu when the app is in Urdu or the student wrote in Urdu script, otherwise in English. */
function Answer({ run }: { run: AgentRun }) {
  const lang = useLang();
  const urdu = !!run.replyUr && (lang === "ur" || !!run.wroteUrdu);
  const text = urdu ? run.replyUr! : run.reply;
  return (
    <>
      <p lang={urdu ? "ur" : "en"} dir={urdu ? "rtl" : undefined} className="text-lg leading-snug font-bold">{text}</p>
      <Listen text={text} urdu={urdu} english={run.reply} />
    </>
  );
}

/** Reads the answer aloud. Urdu answers use an Urdu voice; a device without one reads the English version and says so. */
function Listen({ text, urdu, english }: { text: string; urdu: boolean; english: string }) {
  const t = useT();
  const [can, setCan] = useState(false);
  const [note, setNote] = useState("");
  // Starts loading the voices as soon as the answer shows, so an Urdu voice is ready by the time Listen is pressed.
  useEffect(() => { setCan(canSpeak()); void voicesReady(); return stopSpeaking; }, []);
  if (!can) return null;
  async function play() {
    await voicesReady();
    if (urdu && speak(text, "ur")) { setNote(""); return; }
    speak(urdu ? english : text, "en");
    setNote(urdu ? t("This browser has no Urdu voice, so the answer is read in English. Microsoft Edge and most Android phones have one.") : "");
  }
  return (
    <>
      <button type="button" onClick={play} className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-leaf"><Volume2 size={17} aria-hidden /> {t("Listen")}</button>
      {note && <p className="text-sm text-soft">{note}</p>}
    </>
  );
}
