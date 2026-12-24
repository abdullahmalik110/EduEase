"use client";

import { motion } from "framer-motion";
import { Check, Lock, RotateCcw, Star } from "lucide-react";
import { useState } from "react";
import { ageAt, formatNationalId } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { Student } from "@/lib/types";
import { CountUp } from "../ui/CountUp";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID } from "../ui/motion";
import { Sheet } from "../ui/Sheet";

export const idPrefix = (s: Student) => (ageAt(s.dateOfBirth, Date.now()) >= 18 ? "CNIC" : "BF");
export const initials = (name: string) => name.split(" ").map((p) => p[0]).join("");

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden>
      <rect width="32" height="32" rx="11" fill="#0b7a5b" />
      <path d="M9.5 9.5h13M9.5 16h8.5M9.5 22.5h13" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="22.7" cy="16" r="2" fill="#a6ecd1" />
    </svg>
  );
}

export function TopBar() {
  const { student, balance, state, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="glass mx-auto flex max-w-6xl items-center gap-2 rounded-full p-1.5 sm:gap-3">
        <span className="flex items-center gap-2.5 pl-0.5"><Logo /><span className="hidden text-lg font-extrabold tracking-tight md:block">EduEase</span></span>
        <span className="glass-inset ml-auto flex min-h-9 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-medium whitespace-nowrap max-[379px]:px-2 max-[379px]:text-[10px] sm:text-[13px] md:ml-2">
          <Lock size={12} className="hidden text-leaf min-[400px]:block" aria-hidden />
          <span className="sr-only">Student ID </span>{idPrefix(student)}-{formatNationalId(student.nationalId)}
        </span>
        <motion.span key={balance} initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={LIQUID} className="flex min-h-9 items-center gap-1.5 rounded-full bg-mint px-3 text-sm font-bold text-leaf-deep md:ml-auto">
          <Star size={14} fill="currentColor" aria-hidden /><CountUp value={balance} /><span className="sr-only sm:not-sr-only"> points</span>
        </motion.span>
        <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scaleX: 1.06, scaleY: 0.94 }} transition={LIQUID} onClick={() => setOpen(true)} aria-label={`${student.name}. Switch student or reset the demo`} className="liquid-clear grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold">
          {initials(student.name)}
        </motion.button>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Demo students">
        <p className="text-soft">Both students are invented. Switch to see school support or university grants and jobs.</p>
        <ul className="mt-4 grid gap-3">
          {Object.values(state.students).map((s) => (
            <li key={s.id}>
              <motion.button type="button" whileTap={{ scaleX: 1.02, scaleY: 0.96 }} transition={LIQUID} onClick={() => { dispatch({ type: "student", id: s.id }); setOpen(false); }} aria-pressed={s.id === student.id}
                className={`flex w-full items-center gap-4 rounded-3xl p-4 text-left ${s.id === student.id ? "bg-mint" : "glass-inset"}`}>
                <span className="liquid-clear grid size-12 shrink-0 place-items-center rounded-full font-bold">{initials(s.name)}</span>
                <span className="min-w-0 flex-1"><span className="block font-bold">{s.name}</span><span className="block text-sm text-soft">{s.classLabel}</span></span>
                {s.id === student.id && <Check className="text-leaf" aria-hidden />}
              </motion.button>
            </li>
          ))}
        </ul>
        <LiquidButton tone="clear" className="mt-5 w-full" onClick={() => { dispatch({ type: "reset", now: Date.now() }); setOpen(false); }}><RotateCcw size={18} aria-hidden /> Reset the demo</LiquidButton>
      </Sheet>
    </header>
  );
}
