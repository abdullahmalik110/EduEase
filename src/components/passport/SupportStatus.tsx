"use client";

import { motion } from "framer-motion";
import { Check, EyeOff } from "lucide-react";
import { formatAgo } from "@/lib/format";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import type { CaseStatus, SupportCase } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Glass } from "../ui/Glass";
import { LIQUID, SETTLE } from "../ui/motion";
import { Pill, type PillTone } from "../ui/Pill";

export const STATUS: Record<CaseStatus, { label: string; tone: PillTone }> = {
  review: { label: "With a reviewer", tone: "sky" },
  visit: { label: "Field visit requested", tone: "amber" },
  approved: { label: "Approved", tone: "leaf" },
  funded: { label: "Funded for a term", tone: "leaf" },
  declined: { label: "Not approved", tone: "rose" },
  withdrawn: { label: "Withdrawn", tone: "plain" },
};

export function SupportStatus({ className = "" }: { className?: string }) {
  const t = useT();
  const { myCases, dispatch } = useApp();
  return (
    <Glass className={className}>
      <h2 className="text-xl font-bold">{t("Your applications")}</h2>
      <ul className="mt-4 grid gap-4 lg:grid-cols-2">
        {myCases.map((c) => <CaseTrack key={c.id} item={c} onWithdraw={() => dispatch({ type: "case-withdraw", id: c.id, now: Date.now() })} />)}
      </ul>
    </Glass>
  );
}

function CaseTrack({ item, onWithdraw }: { item: SupportCase; onWithdraw: () => void }) {
  const now = useNow();
  const visited = item.events.some((e) => e.text.startsWith("Field visit"));
  const steps = ["Sent", ...(visited ? ["Field visit"] : []), "Approved", ...(item.kind === "hardship" ? ["Funded"] : [])];
  const at = { review: 0, visit: 1, approved: steps.indexOf("Approved"), funded: steps.length - 1, declined: 0, withdrawn: -1 }[item.status];
  const last = item.events.at(-1)!;
  const { label, tone } = STATUS[item.status];
  return (
    <motion.li layout transition={SETTLE} className="glass-inset rounded-3xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><p className="font-bold">{item.programmeTitle}</p><p className="font-mono text-[13px] text-soft">{item.ticket}</p></div>
        <motion.span key={item.status} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={LIQUID}><Pill tone={tone}>{label}</Pill></motion.span>
      </div>
      <ol className="mt-4 flex" aria-label="Progress">
        {steps.map((s, i) => (
          <li key={s} className="relative flex-1 last:flex-none">
            {i < steps.length - 1 && <span aria-hidden className="absolute top-2.5 left-6 h-1 w-[calc(100%-1.75rem)] overflow-hidden rounded bg-[#cfdbe9]"><motion.span className="block h-full bg-leaf" initial={false} animate={{ width: i < at ? "100%" : "0%" }} transition={SETTLE} /></span>}
            <motion.span initial={false} animate={{ scale: i === at ? 1.12 : 1 }} transition={LIQUID} className={`relative grid size-6 place-items-center rounded-full ${i <= at ? "bg-leaf text-white" : "bg-white ring-2 ring-[#b9c9dc]"}`}>{i <= at && <Check size={13} strokeWidth={4} aria-hidden />}</motion.span>
            <span className="mt-1.5 block text-[13px] font-semibold">{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm"><strong>{last.actor}:</strong> {last.text}. <span className="text-soft">{formatAgo(last.at, now)}</span></p>
      {item.kind === "hardship" && <p className="mt-2 flex items-center gap-2 text-sm text-soft"><EyeOff size={15} aria-hidden /> Your reason is sealed as {item.tag}</p>}
      {(item.status === "review" || item.status === "visit") && <button type="button" data-mood="caring" onClick={onWithdraw} className="mt-1 min-h-11 text-sm font-bold text-rose-ink underline-offset-4 hover:underline">Withdraw</button>}
    </motion.li>
  );
}
