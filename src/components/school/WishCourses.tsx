"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookPlus, Plus, X } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";

/** Short courses students often ask about, beside their school subjects. */
const IDEAS = ["Computer basics", "Coding for beginners", "Spoken English", "Graphic design", "Freelancing", "Robotics", "First aid", "Urdu calligraphy", "Solar and electrical", "Digital marketing"];

/** Courses the student would like to take. Kept in their settings, and only they can change the list. */
export function WishCourses() {
  const { state, student, dispatch } = useApp();
  const t = useT();
  const mine = state.prefs[student.id].wishCourses ?? [];
  const [text, setText] = useState("");
  const save = (list: string[]) => dispatch({ type: "prefs", patch: { wishCourses: list } });
  const add = (name: string) => { const n = name.trim(); if (n && !mine.some((m) => m.toLowerCase() === n.toLowerCase()) && mine.length < 12) save([...mine, n]); };
  const ideas = IDEAS.filter((i) => !mine.includes(i));
  return (
    <Glass className="sm:col-span-2 lg:col-span-3">
      <h2 className="flex items-center gap-2 text-xl font-bold"><BookPlus size={20} className="text-leaf" aria-hidden /> {t("Courses you want to take")}</h2>
      <p className="text-[15px] text-soft">{t("Add any course you would like to learn besides your school subjects. The list is saved on your profile, and you can change it any time.")}</p>
      {mine.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2.5" aria-label={t("Your courses")}>
          <AnimatePresence initial={false}>
            {mine.map((c) => (
              <motion.li key={c} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={SETTLE}
                className="liquid-leaf flex min-h-11 items-center gap-1 rounded-full py-1 pr-1 pl-4 text-sm font-semibold text-white">
                <span dir="auto">{c}</span>
                <button type="button" aria-label={t("Remove {course}", { course: c })} onClick={() => save(mine.filter((m) => m !== c))} className="grid size-8 place-items-center rounded-full hover:bg-white/20"><X size={15} aria-hidden /></button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : <p className="mt-3 text-soft">{t("None yet. Pick one below or write your own.")}</p>}
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(text); setText(""); }}>
        <label htmlFor="wish-course" className="sr-only">{t("Course name")}</label>
        <input id="wish-course" className="field flex-1" maxLength={60} placeholder={t("For example, Python or Chinese language")} value={text} onChange={(e) => setText(e.target.value)} dir="auto" />
        <LiquidButton type="submit" disabled={!text.trim() || mine.length >= 12}><Plus size={16} aria-hidden /> {t("Add")}</LiquidButton>
      </form>
      {ideas.length > 0 && (
        <>
          <p className="mt-4 text-sm font-bold text-soft">{t("Ideas")}</p>
          <ul className="mt-2 flex flex-wrap gap-2">{ideas.map((i) => <li key={i}><button type="button" onClick={() => add(i)} className="liquid-clear inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold"><Plus size={14} aria-hidden />{t(i)}</button></li>)}</ul>
        </>
      )}
    </Glass>
  );
}
