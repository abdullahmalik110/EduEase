"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Award, BookCheck, CalendarCheck, Gift, GraduationCap, PencilLine, Undo2 } from "lucide-react";
import { useState } from "react";
import { formatAgo, formatNumber } from "@/lib/format";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import type { PointEntry } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Glass } from "../ui/Glass";
import { SETTLE } from "../ui/motion";
import { Segmented } from "../ui/Segmented";

const KINDS: Record<PointEntry["kind"], { Icon: typeof Gift; tint: string }> = {
  grade: { Icon: GraduationCap, tint: "bg-sky-tint text-[#0d4f86]" },
  attendance: { Icon: CalendarCheck, tint: "bg-mint text-leaf-deep" },
  quiz: { Icon: PencilLine, tint: "bg-lilac text-[#473a9e]" },
  certificate: { Icon: Award, tint: "bg-amber-tint text-amber-ink" },
  unit: { Icon: BookCheck, tint: "bg-mint text-leaf-deep" },
  refund: { Icon: Undo2, tint: "bg-sky-tint text-[#0d4f86]" },
  redeem: { Icon: Gift, tint: "bg-rose-tint text-rose-ink" },
};
type Filter = "all" | "grade" | "quiz" | "attendance" | "unit";

export function LedgerCard({ className = "" }: { className?: string }) {
  const t = useT();
  const { student } = useApp();
  const now = useNow();
  const [filter, setFilter] = useState<Filter>("all");
  const [all, setAll] = useState(false);
  const rows = student.ledger.filter((e) => filter === "all" || e.kind === filter);
  const shown = all ? rows : rows.slice(0, 5);
  return (
    <Glass className={className}>
      <h2 className="text-xl font-bold">{t("How the points were earned")}</h2>
      <div className="mt-2">
        <Segmented id="ledger-chip" kind="chips" label="Filter points" value={filter} onChange={setFilter}
          options={[{ value: "all", label: "All" }, { value: "grade", label: "Grades" }, { value: "unit", label: "Units" }, { value: "quiz", label: "Quizzes" }, { value: "attendance", label: "Attendance" }]} />
      </div>
      <ul className="mt-2">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((e) => {
            const { Icon, tint } = KINDS[e.kind];
            return (
              <motion.li layout key={e.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={SETTLE} className="flex items-center gap-3.5 border-b border-[#dbe5f0]/70 py-3 last:border-0">
                <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${tint}`}><Icon size={18} aria-hidden /></span>
                <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">{e.label}</p><p className="text-sm text-soft">{e.detail}. {formatAgo(e.at, now)}</p></div>
                <span className={`font-bold tabular-nums ${e.points < 0 ? "text-rose-ink" : "text-leaf"}`}>{e.points < 0 ? "−" : "+"}{formatNumber(Math.abs(e.points))}</span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {rows.length > 5 && <button type="button" onClick={() => setAll(!all)} className="mt-1 min-h-11 text-sm font-bold text-leaf underline-offset-4 hover:underline">{all ? "Show fewer" : `Show all ${rows.length}`}</button>}
    </Glass>
  );
}
