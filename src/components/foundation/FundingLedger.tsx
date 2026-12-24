"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, CircleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { firstBrokenBlock } from "@/lib/crypto";
import { formatDate, formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";

export function FundingLedger() {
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
