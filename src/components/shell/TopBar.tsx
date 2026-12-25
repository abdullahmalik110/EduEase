"use client";

import { motion } from "framer-motion";
import { Lock, Star } from "lucide-react";
import { accountById } from "@/data/schools";
import { ageAt, formatNationalId } from "@/lib/format";
import { isStudent, schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { Student } from "@/lib/types";
import { PORTALS } from "../auth/portals";
import { CountUp } from "../ui/CountUp";
import { LIQUID } from "../ui/motion";
import { LangToggle } from "./LangToggle";
import { Logo } from "./Logo";

export const idPrefix = (s: Student) => (ageAt(s.dateOfBirth, Date.now()) >= 18 ? "CNIC" : "BF");
export const initials = (name: string) => name.split(" ").map((p) => p[0]).join("");

export function TopBar() {
  const { portal, student, balance, state, dispatch } = useApp();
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
          </>
        ) : (
          <span className="glass-inset mr-auto flex min-h-9 min-w-0 items-center gap-2 rounded-full px-3 text-sm font-semibold"><Mark size={15} className="shrink-0 text-leaf" aria-hidden /><span className="truncate">{account.org ?? schoolOf(state).name}</span></span>
        )}
        <LangToggle />
      </div>
    </header>
  );
}
