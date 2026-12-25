"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Gift, Sparkles } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { isLive } from "@/lib/summary";
import { Stagger } from "../ui/Glass";
import { rise, SETTLE } from "../ui/motion";
import { Segmented } from "../ui/Segmented";
import { AskBar } from "./AskBar";
import { Orb } from "./Orb";
import { ProgrammeCard } from "./ProgrammeCard";

type Filter = "all" | "yes" | "almost" | "applied";

export function CompanionView() {
  const { matches, myCases, myJobs, student, state, thinking } = useApp();
  const [filter, setFilter] = useState<Filter>("all");
  const [tab, setTab] = useState<"ask" | "programmes">("ask");
  const t = useT();
  const applied = new Set([...myCases.filter(isLive).map((c) => c.programmeId), ...myJobs.map((a) => a.jobId)]);
  const groups: Record<Filter, typeof matches> = {
    all: matches,
    yes: matches.filter((m) => m.eligible && !applied.has(m.programme.id)),
    almost: matches.filter((m) => m.failed === 1 && m.programme.kind !== "aid"),
    applied: matches.filter((m) => applied.has(m.programme.id)),
  };
  const empty = { all: "", yes: "You have applied for everything you qualify for today. A quiz or a verified certificate can add a strength and open more.", almost: "Nothing is one step away right now.", applied: "You have not applied for anything yet." }[filter];
  return (
    <>
      <div className="flex justify-center"><Segmented id="companion-tab" label="Ask AI or programmes" value={tab} onChange={setTab} options={[
        { value: "ask", label: t("Ask AI"), icon: <Sparkles size={16} /> }, { value: "programmes", label: t("Programmes for you"), icon: <Gift size={16} />, count: groups.yes.length || undefined }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: tab === "ask" ? -24 : 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-4">
          {tab === "ask" ? (
      <Stagger className="mx-auto grid max-w-3xl justify-items-center gap-5 pt-2 text-center sm:pt-6">
        <motion.div variants={rise}><Orb size={132} busy={!!state.run || thinking} /></motion.div>
        <motion.h1 variants={rise} className="text-[32px] leading-tight font-extrabold sm:text-5xl">{t("What do you need, {name}?", { name: student.name.split(" ")[0]! })}</motion.h1>
        <motion.p variants={rise} className="max-w-xl text-lg text-soft">{t("I hide private details, check your signed records against each rule and prepare the form. A person decides on all money.")}</motion.p>
        <motion.div variants={rise} className="w-full"><AskBar /></motion.div>
        {groups.yes.length > 0 && <motion.button variants={rise} type="button" onClick={() => setTab("programmes")} className="liquid-clear min-h-11 rounded-full px-5 text-sm font-semibold">{t("You qualify for {n} programmes. See them", { n: String(groups.yes.length) })}</motion.button>}
      </Stagger>
          ) : (
      <section>
        <h1 className="text-[30px] leading-tight font-extrabold sm:text-4xl">{t("Programmes for you")}</h1>
        <p className="mt-1 text-lg text-soft">{t("Scholarships, fee help and jobs matched to your signed records.")}</p>
        <div className="mt-3"><Segmented id="programme-chip" kind="chips" label="Filter programmes" value={filter} onChange={setFilter}
          options={[{ value: "all", label: t("All"), count: groups.all.length }, { value: "yes", label: t("You qualify"), count: groups.yes.length }, { value: "almost", label: t("One step away"), count: groups.almost.length }, { value: "applied", label: t("Applied"), count: groups.applied.length }]} /></div>
        {groups[filter].length === 0 && <p className="glass mt-3 rounded-[28px] p-6 text-soft">{empty}</p>}
        <ul className="mt-3 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">{groups[filter].map((m) => <ProgrammeCard key={m.programme.id} match={m} />)}</AnimatePresence>
        </ul>
      </section>
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
