"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, CircleAlert, Minus, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { FOUNDATIONS, MIN_COHORT } from "@/data/mockData";
import { firstBrokenBlock } from "@/lib/crypto";
import { formatDate, formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { Cohort } from "@/lib/types";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";

export function FoundationGateway() {
  const { state } = useApp();
  const [foundation, setFoundation] = useState<string>(FOUNDATIONS[0]);
  return (
    <>
      <p className="text-sm font-bold">Giving as</p>
      <Segmented id="foundation-chip" kind="chips" label="Giving as" value={foundation} onChange={setFoundation} options={FOUNDATIONS.map((f) => ({ value: f, label: f }))} />
      <div className="mt-3 grid items-start gap-5 lg:grid-cols-12">
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {state.cohorts.filter((c) => c.students >= MIN_COHORT).map((c) => <CohortCard key={c.id} cohort={c} foundation={foundation} />)}
          <p className="text-sm text-soft sm:col-span-2">Groups with fewer than {MIN_COHORT} students stay hidden, so no child can be picked out.</p>
        </Stagger>
        <Stagger className="lg:col-span-5"><FundingLedger /></Stagger>
      </div>
    </>
  );
}

function CohortCard({ cohort: c, foundation }: { cohort: Cohort; foundation: string }) {
  const { dispatch, state, student } = useApp();
  const waiting = c.students - c.funded;
  const [wanted, setWanted] = useState(1);
  const count = Math.min(wanted, waiting);
  const each = c.tuitionPerTerm + c.stipendPerTerm;
  const justJoined = state.cases.some((k) => k.studentId === student.id && k.kind === "hardship" && k.status === "approved" && (k.programmeId === "return-to-school" ? "LHR-RTS" : student.cohortId) === c.id);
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
            <LiquidButton className="mt-3 w-full" onClick={() => { dispatch({ type: "fund", cohortId: c.id, students: count, foundation, now: Date.now() }); setWanted(1); }}>Fund {formatPkr(each * count)}</LiquidButton>
          </>
        ) : <p className="rounded-3xl bg-mint p-4 text-center font-bold text-leaf-deep">Every student here is funded</p>}
      </div>
    </Glass>
  );
}

function FundingLedger() {
  const { state } = useApp();
  const [edited, setEdited] = useState(false);
  // The test changes only this copy. The real ledger is append-only.
  const chain = useMemo(() => state.funding.map((b) => (edited && b.index === 1 ? { ...b, tuition: b.tuition / 10 } : b)), [state.funding, edited]);
  const broken = useMemo(() => firstBrokenBlock(chain), [chain]);
  const total = chain.reduce((sum, b) => sum + b.tuition + b.stipend, 0);
  const titles = Object.fromEntries(state.cohorts.map((c) => [c.id, `${c.title}, ${c.area}`]));
  return (
    <Glass>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Public funding ledger</h2>
        <motion.span key={broken} role="status" initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={LIQUID}>{broken < 0 ? <Pill tone="leaf"><BadgeCheck size={14} aria-hidden /> Chain intact</Pill> : <Pill tone="rose"><CircleAlert size={14} aria-hidden /> Broken at entry {broken + 1}</Pill>}</motion.span>
      </div>
      <p className="mt-1 text-[15px] text-soft">{formatPkr(total)} given. Each entry holds the hash of the one before, so an edit shows at once.</p>
      <ol className="mt-4">
        <AnimatePresence initial={false}>
          {[...chain].reverse().map((b) => {
            const bad = broken >= 0 && b.index >= broken;
            return (
              <motion.li layout key={b.index} initial={{ opacity: 0, y: -30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={SETTLE} className="relative pb-5 pl-9 last:pb-0">
                {b.index > 0 && <span aria-hidden className={`absolute top-6 bottom-0 left-[9px] w-0.5 ${bad ? "bg-[#e08a94]" : "bg-leaf/35"}`} />}
                <span aria-hidden className={`absolute top-1 left-0 size-5 rounded-full border-4 border-white shadow ${bad ? "bg-[#d4525f]" : "bg-leaf"}`} />
                <div className="flex flex-wrap justify-between gap-x-3"><p className="font-bold">{b.foundation}</p><p className={`font-bold tabular-nums ${bad ? "text-rose-ink" : "text-leaf"}`}>{formatPkr(b.tuition + b.stipend)}</p></div>
                <p className="text-sm text-soft">{b.students} {b.students === 1 ? "student" : "students"}, {titles[b.cohortId]}. {formatDate(b.at)}</p>
                <p className="truncate font-mono text-xs text-soft"><span className="sr-only">Hash </span>{b.hash.slice(0, 28)}</p>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
      <LiquidButton tone="clear" className="mt-5 w-full" aria-pressed={edited} onClick={() => setEdited(!edited)}>{edited ? "Undo the edit" : "Test it: edit an old entry"}</LiquidButton>
    </Glass>
  );
}
