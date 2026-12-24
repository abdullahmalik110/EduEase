"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { isLive } from "@/lib/summary";
import { Stagger } from "../ui/Glass";
import { rise } from "../ui/motion";
import { Segmented } from "../ui/Segmented";
import { AskBar } from "./AskBar";
import { Orb } from "./Orb";
import { ProgrammeCard } from "./ProgrammeCard";

type Filter = "all" | "yes" | "almost" | "applied";

export function CompanionView() {
  const { matches, myCases, myJobs, student, state, thinking } = useApp();
  const [filter, setFilter] = useState<Filter>("all");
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
      <Stagger className="mx-auto grid max-w-3xl justify-items-center gap-5 pt-2 text-center sm:pt-6">
        <motion.div variants={rise}><Orb size={132} busy={!!state.run || thinking} /></motion.div>
        <motion.h1 variants={rise} className="text-[32px] leading-tight font-extrabold sm:text-5xl">{t("What do you need, {name}?", { name: student.name.split(" ")[0]! })}</motion.h1>
        <motion.p variants={rise} className="max-w-xl text-lg text-soft">{t("I hide private details, check your signed records against each rule and prepare the form. A person decides on all money.")}</motion.p>
        <motion.div variants={rise} className="w-full"><AskBar /></motion.div>
      </Stagger>
      <section className="mt-12">
        <h2 className="text-2xl font-extrabold">{t("Programmes for you")}</h2>
        <div className="mt-2"><Segmented id="programme-chip" kind="chips" label="Filter programmes" value={filter} onChange={setFilter}
          options={[{ value: "all", label: t("All"), count: groups.all.length }, { value: "yes", label: t("You qualify"), count: groups.yes.length }, { value: "almost", label: t("One step away"), count: groups.almost.length }, { value: "applied", label: t("Applied"), count: groups.applied.length }]} /></div>
        {groups[filter].length === 0 && <p className="glass mt-3 rounded-[28px] p-6 text-soft">{empty}</p>}
        <ul className="mt-3 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">{groups[filter].map((m) => <ProgrammeCard key={m.programme.id} match={m} />)}</AnimatePresence>
        </ul>
      </section>
    </>
  );
}
