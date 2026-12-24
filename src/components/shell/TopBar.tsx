"use client";

import { motion } from "framer-motion";
import { Languages, Lock, LogOut, RotateCcw, Settings, Star, UsersRound } from "lucide-react";
import { useState } from "react";
import { accountById } from "@/data/schools";
import { ageAt, formatNationalId } from "@/lib/format";
import { isStudent, schoolOf } from "@/lib/reducer";
import { setLang, useLang } from "@/lib/language";
import { useApp } from "@/lib/store";
import type { Student } from "@/lib/types";
import { AccountList } from "../auth/AccountList";
import { PORTALS } from "../auth/portals";
import { CountUp } from "../ui/CountUp";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID } from "../ui/motion";
import { Sheet } from "../ui/Sheet";
import { Logo } from "./Logo";

export const idPrefix = (s: Student) => (ageAt(s.dateOfBirth, Date.now()) >= 18 ? "CNIC" : "BF");
export const initials = (name: string) => name.split(" ").map((p) => p[0]).join("");

export function TopBar() {
  const { portal, student, balance, state, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const lang = useLang();
  if (!state.account) return null;
  const account = accountById(state.account);
  const { label, Icon: Mark } = PORTALS[portal];
  const asStudent = isStudent(state.account);
  return (
    <header className="sticky top-0 z-30 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="glass mx-auto flex max-w-6xl items-center gap-2 rounded-full p-1.5 sm:gap-3">
        <span className="flex items-center gap-2.5 pl-0.5"><Logo /><span className="hidden text-lg font-extrabold tracking-tight md:block">EduEase</span>{!asStudent && <span className="text-sm font-bold text-leaf max-md:hidden">{label}</span>}</span>
        {asStudent ? (
          <>
            <span className="glass-inset ml-auto flex min-h-9 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-medium whitespace-nowrap max-[379px]:px-2 max-[379px]:text-[10px] sm:text-[13px] md:ml-2">
              <Lock size={12} className="hidden text-leaf min-[400px]:block" aria-hidden />
              <span className="sr-only">Student ID </span>{idPrefix(student)}-{formatNationalId(student.nationalId)}
            </span>
            <motion.button type="button" onClick={() => dispatch({ type: "view", view: "rewards" })} key={balance} initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={LIQUID} className="flex min-h-11 items-center gap-1.5 rounded-full bg-mint px-3 text-sm font-bold text-leaf-deep md:ml-auto">
              <Star size={14} fill="currentColor" aria-hidden /><CountUp value={balance} /><span className="sr-only sm:not-sr-only"> points</span>
            </motion.button>
            <button type="button" onClick={() => setLang(lang === "ur" ? "en" : "ur")} aria-label={lang === "ur" ? "Switch to English" : "اردو میں دیکھیں"} lang={lang === "ur" ? "en" : "ur"}
              className="glass-inset flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-leaf-deep">
              <Languages size={15} aria-hidden /><span className="max-[379px]:sr-only">{lang === "ur" ? "English" : "اردو"}</span>
            </button>
            <button type="button" onClick={() => dispatch({ type: "view", view: "settings" })} aria-label="Settings" aria-current={state.view === "settings" ? "page" : undefined}
              className={`grid size-11 shrink-0 place-items-center rounded-full max-[359px]:hidden ${state.view === "settings" ? "liquid-leaf text-white" : "glass-inset text-leaf-deep"}`}>
              <Settings size={18} aria-hidden />
            </button>
          </>
        ) : (
          <span className="glass-inset mr-auto flex min-h-9 min-w-0 items-center gap-2 rounded-full px-3 text-sm font-semibold"><Mark size={15} className="shrink-0 text-leaf" aria-hidden /><span className="truncate">{account.org ?? schoolOf(state).name}</span></span>
        )}
        <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scaleX: 1.06, scaleY: 0.94 }} transition={LIQUID} onClick={() => setOpen(true)} aria-label={`Account menu for ${account.name}`} className="liquid-clear grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold">
          {initials(account.name)}
        </motion.button>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Your account">
        <div className="flex items-center gap-4 rounded-3xl bg-mint/70 p-4">
          <span className="liquid-clear grid size-14 shrink-0 place-items-center rounded-full text-lg font-bold">{initials(account.name)}</span>
          <div className="min-w-0"><p className="text-lg font-bold">{account.name}</p><p className="text-soft">{account.role}</p></div>
        </div>
        {asStudent && <LiquidButton size="lg" tone="clear" className="mt-4 w-full" onClick={() => { dispatch({ type: "view", view: "settings" }); setOpen(false); }}><Settings size={18} aria-hidden /> Settings</LiquidButton>}
        <LiquidButton size="lg" className="mt-4 w-full" onClick={() => dispatch({ type: "sign-out" })}><LogOut size={18} aria-hidden /> Log out</LiquidButton>
        <h3 className="mt-7 flex items-center gap-2 font-bold"><UsersRound size={18} aria-hidden /> Switch account</h3>
        <div className="mt-3"><AccountList current={state.account} onPick={(id) => { dispatch({ type: "sign-in", id }); setOpen(false); }} /></div>
        <LiquidButton tone="clear" className="mt-5 w-full" onClick={() => { dispatch({ type: "reset", now: Date.now() }); setOpen(false); }}><RotateCcw size={18} aria-hidden /> Reset the demo data</LiquidButton>
        <p className="mt-2 text-center text-sm text-soft">Resets the shared demo data in this browser.</p>
      </Sheet>
    </header>
  );
}
