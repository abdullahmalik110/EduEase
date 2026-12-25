"use client";

import { motion } from "framer-motion";
import { Award } from "lucide-react";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { isLive } from "@/lib/summary";
import { Stagger } from "../ui/Glass";
import { rise } from "../ui/motion";
import { AskBar } from "./AskBar";
import { Orb } from "./Orb";

export function CompanionView() {
  const { matches, myCases, myJobs, student, state, thinking, dispatch } = useApp();
  const t = useT();
  const applied = new Set([...myCases.filter(isLive).map((c) => c.programmeId), ...myJobs.map((a) => a.jobId)]);
  const ready = matches.filter((m) => m.eligible && !applied.has(m.programme.id)).length;
  return (
    <Stagger className="mx-auto grid max-w-3xl justify-items-center gap-5 pt-2 text-center sm:pt-6">
      <motion.div variants={rise}><Orb size={132} busy={!!state.run || thinking} /></motion.div>
      <motion.h1 variants={rise} className="text-[32px] leading-tight font-extrabold sm:text-5xl">{t("What do you need, {name}?", { name: student.name.split(" ")[0]! })}</motion.h1>
      <motion.p variants={rise} className="max-w-xl text-lg text-soft">{t("I hide private details, check your signed records against each rule and prepare the form. A person decides on all money.")}</motion.p>
      <motion.div variants={rise} className="w-full"><AskBar /></motion.div>
      {ready > 0 && (
        <motion.button variants={rise} type="button" onClick={() => dispatch({ type: "view", view: "programmes" })} className="liquid-clear inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold">
          <Award size={16} className="text-leaf" aria-hidden />{t("You qualify for {n} programmes. See them", { n: String(ready) })}
        </motion.button>
      )}
    </Stagger>
  );
}
