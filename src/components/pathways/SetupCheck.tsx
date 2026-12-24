"use client";

import { motion } from "framer-motion";
import { Check, CircleAlert, LoaderCircle, Mic, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { MediaFault } from "@/lib/camera";
import { ageAt } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { useWatch } from "@/lib/useWatch";
import { WARNING_LIMIT } from "@/lib/watch";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID } from "../ui/motion";
import { SelfView } from "./SelfView";

const FAULT: Record<MediaFault | "engine", string> = {
  insecure: "This page can't use the camera here. Open EduEase on localhost or over https.",
  denied: "The camera or microphone was blocked. Allow both in your browser's address bar, then try again.",
  missing: "No camera and microphone were found on this device.",
  busy: "Another app is using the camera. Close it and try again.",
  virtual: "A virtual camera is on. Choose your real camera and try again.",
  engine: "The camera check could not load. Check your connection and try again.",
};

interface Props { watch: ReturnType<typeof useWatch>; triesLeft: number; onStart: () => void; onPractise: () => void }

export function SetupCheck({ watch, triesLeft, onStart, onPractise }: Props) {
  const { student } = useApp();
  const [agreed, setAgreed] = useState(false);
  const { phase, fault, signs, stream } = watch;
  const minor = ageAt(student.dateOfBirth, Date.now()) < 18;
  const ready = phase === "ready";
  const checks = [
    { label: "Camera and microphone on", ok: !!stream },
    { label: signs.faces > 1 ? "Only you should be in view" : "Your face is in view", ok: ready && signs.faces === 1 },
    { label: signs.phone ? "Put the phone away" : "No phone in view", ok: ready && !signs.phone },
    { label: signs.calm ? "The room is quiet" : "Find a quieter place", ok: ready && signs.calm },
    { label: signs.second ? "Unplug the second screen" : "One screen only", ok: ready && !signs.second },
  ];

  if (triesLeft === 0) {
    return (
      <div className="py-6 text-center">
        <h3 className="text-2xl font-extrabold">Both counted tries are used</h3>
        <p className="mx-auto mt-2 max-w-md text-soft">You can still practise as often as you like. Practice shows each answer and earns no points.</p>
        <LiquidButton size="lg" className="mt-6" onClick={onPractise}>Practise</LiquidButton>
      </div>
    );
  }

  if (phase === "idle" || phase === "failed") {
    return (
      <div className="grid gap-6 pt-2">
        <div>
          <h3 className="text-3xl leading-tight font-extrabold">This quiz is supervised</h3>
          <p className="mt-2 text-lg text-soft">Points count only when you work alone. {triesLeft === 1 ? "This is your last counted try." : "You have two counted tries."}</p>
        </div>
        <ul className="grid gap-3 text-[15px] sm:grid-cols-2">
          {[["Camera and microphone stay on", "They look for a second person, a phone, talking and looking away."],
            ["Stay on this page", "Changing tab or app, or closing full screen, is a warning."],
            ["45 seconds a question", "Questions and options come in a new order. Copying is off."],
            [`${WARNING_LIMIT} warnings stop the quiz`, "Your teacher then decides if the score counts."]].map(([title, text]) => (
            <li key={title} className="glass-inset rounded-3xl p-4"><p className="font-bold">{title}</p><p className="mt-0.5 text-soft">{text}</p></li>
          ))}
        </ul>
        <p className="flex gap-3 rounded-3xl bg-mint/70 p-4 text-[15px]"><ShieldCheck className="shrink-0 text-leaf" size={22} aria-hidden /><span><strong>Nothing is recorded or sent.</strong> Your device checks the picture and sound, then drops them. Only the time and type of each warning is saved.</span></p>
        <label className="flex cursor-pointer items-start gap-3 text-[15px]"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-6 shrink-0 accent-leaf" /><span>{minor ? `My guardian, ${student.guardian.name}, and I agree to the camera and microphone for this quiz.` : "I agree to the camera and microphone for this quiz."}</span></label>
        {phase === "failed" && fault && <p role="alert" className="flex gap-3 rounded-3xl bg-rose-tint p-4 font-semibold text-rose-ink"><CircleAlert className="shrink-0" size={20} aria-hidden />{FAULT[fault]}</p>}
        <div className="flex flex-wrap gap-3">
          <LiquidButton size="lg" className="flex-auto" disabled={!agreed} onClick={() => void watch.open()}>{phase === "failed" ? "Try again" : "Turn on camera and microphone"}</LiquidButton>
          <LiquidButton size="lg" tone="clear" className="flex-auto" onClick={onPractise}>Practise without camera</LiquidButton>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 pt-2">
      <h3 className="text-3xl leading-tight font-extrabold">Get set</h3>
      <div className="grid items-center gap-6 sm:grid-cols-2">
        <div className="relative overflow-hidden rounded-[28px] shadow-[0_20px_40px_-20px_rgb(24_52_88/0.4)] ring-4 ring-white">
          <SelfView stream={stream} className="aspect-4/3 w-full" />
          <div className="absolute inset-x-4 bottom-4 flex items-center gap-2 rounded-full bg-white/85 px-3 py-2" role="img" aria-label="Microphone level"><Mic size={16} className="text-leaf" aria-hidden /><span className="h-2 flex-1 overflow-hidden rounded-full bg-[#dfe8f3]"><span className="block h-full rounded-full bg-leaf transition-[width] duration-200" style={{ width: `${Math.min(100, signs.level * 600)}%` }} /></span></div>
        </div>
        <ul className="grid gap-3" aria-live="polite">
          {checks.map((c, i) => (
            <li key={i} className="flex items-center gap-3 text-[17px] font-semibold">
              <motion.span key={String(c.ok)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={LIQUID} className={`grid size-8 shrink-0 place-items-center rounded-full ${c.ok ? "bg-leaf text-white" : "bg-amber-tint text-amber-ink"}`}>
                {c.ok ? <Check size={17} strokeWidth={3.5} aria-label="Ready" /> : ready ? <CircleAlert size={18} aria-label="Needs fixing" /> : <LoaderCircle size={18} className="animate-spin" aria-label="Checking" />}
              </motion.span>{c.label}
            </li>
          ))}
        </ul>
      </div>
      <p className="text-soft">{ready ? "Sit the way you will during the quiz and look at the screen, then start." : "Loading the camera check. The first time can take a minute on a slow connection."}</p>
      <LiquidButton size="lg" disabled={!checks.every((c) => c.ok)} onClick={onStart}>Start in full screen</LiquidButton>
    </div>
  );
}
