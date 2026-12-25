"use client";

import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { isLive } from "@/lib/summary";
import { Heading } from "../ui/Heading";
import { Segmented } from "../ui/Segmented";
import { ProgrammeCard } from "./ProgrammeCard";

type Filter = "all" | "yes" | "almost" | "applied";

/** Every scholarship, fee help and job matched to the student's signed records, in its own menu item. */
export function ProgrammesView() {
  const { matches, myCases, myJobs } = useApp();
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
      <Heading title={t("Programs and scholarships")}>{t("Scholarships, fee help and jobs matched to your signed records.")}</Heading>
      <div className="mt-4"><Segmented id="programme-chip" kind="chips" label="Filter programmes" value={filter} onChange={setFilter}
        options={[{ value: "all", label: t("All"), count: groups.all.length }, { value: "yes", label: t("You qualify"), count: groups.yes.length }, { value: "almost", label: t("One step away"), count: groups.almost.length }, { value: "applied", label: t("Applied"), count: groups.applied.length }]} /></div>
      {groups[filter].length === 0 && <p className="glass mt-3 rounded-[28px] p-6 text-soft">{t(empty)}</p>}
      <ul className="mt-3 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">{groups[filter].map((m) => <ProgrammeCard key={m.programme.id} match={m} />)}</AnimatePresence>
      </ul>
    </>
  );
}
