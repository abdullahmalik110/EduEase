"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { MIN_COHORT } from "@/data/mockData";
import { formatPkr } from "@/lib/format";
import { cohortFor } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { Cohort } from "@/lib/types";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID } from "../ui/motion";
import { Pill } from "../ui/Pill";

export function GroupsView() {
  const { state } = useApp();
  return (
    <>
      <Heading title="Groups to support">Verified students in groups, never a name, ID or address.</Heading>
      <Stagger className="mt-6 grid gap-5 sm:grid-cols-2">
        {state.cohorts.filter((c) => c.students >= MIN_COHORT).map((c) => <CohortCard key={c.id} cohort={c} />)}
        <p className="text-sm text-soft sm:col-span-2">Groups with fewer than {MIN_COHORT} students stay hidden, so no child can be picked out.</p>
      </Stagger>
    </>
  );
}

function CohortCard({ cohort: c }: { cohort: Cohort }) {
  const { dispatch, state } = useApp();
  const waiting = c.students - c.funded;
  const [wanted, setWanted] = useState(1);
  const count = Math.min(wanted, waiting);
  const each = c.tuitionPerTerm + c.stipendPerTerm;
  const justJoined = state.cases.some((k) => k.studentId && k.kind === "hardship" && k.status === "approved" && cohortFor(k, state.students) === c.id);
  const step = "liquid-clear grid size-11 place-items-center rounded-full disabled:opacity-40";
  return (
    <Glass className="flex flex-col p-5! sm:p-6!">
      <div className="flex flex-wrap items-center justify-between gap-2"><Pill tone="leaf"><BadgeCheck size={14} aria-hidden /> Verified</Pill><span className="font-mono text-[13px] text-soft">{c.id}</span></div>
      <h2 className="mt-3 text-xl font-extrabold">{c.title}</h2>
      <p className="text-[15px] text-soft">{c.area}. {c.detail}. Average result {c.averageScore}%.</p>
      <AnimatePresence>{justJoined && <motion.p initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={LIQUID} className="mt-2"><Pill tone="amber">1 student just approved</Pill></motion.p>}</AnimatePresence>
      <p className="mt-4 text-[15px]"><strong className="text-2xl font-extrabold">{waiting}</strong> of {c.students} students still need a sponsor</p>
      <Bar className="mt-2" value={c.funded / c.students} label={`${c.title} funded`} />
      <p className="mt-3 text-sm text-soft">Per student, per term: {formatPkr(c.tuitionPerTerm)} fees and {formatPkr(c.stipendPerTerm)} stipend</p>
      <div className="mt-auto pt-5">
        {waiting > 0 ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <div role="group" aria-label="Students to fund" className="flex items-center gap-2">
                <button type="button" className={step} disabled={count <= 1} onClick={() => setWanted(count - 1)} aria-label="One fewer"><Minus size={17} /></button>
                <output className="min-w-7 text-center text-lg font-extrabold tabular-nums">{count}</output>
                <button type="button" className={step} disabled={count >= waiting} onClick={() => setWanted(count + 1)} aria-label="One more"><Plus size={17} /></button>
              </div>
              <button type="button" onClick={() => setWanted(waiting)} className="min-h-11 text-sm font-bold text-leaf underline-offset-4 hover:underline">All {waiting}</button>
            </div>
            <LiquidButton className="mt-3 w-full" onClick={() => { dispatch({ type: "fund", cohortId: c.id, students: count, now: Date.now() }); setWanted(1); }}>Fund {formatPkr(each * count)}</LiquidButton>
          </>
        ) : <p className="rounded-3xl bg-mint p-4 text-center font-bold text-leaf-deep">Every student here is funded</p>}
      </div>
    </Glass>
  );
}
