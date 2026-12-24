"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Briefcase, ChevronDown, GraduationCap, HandHeart, Zap } from "lucide-react";
import { useId, useState } from "react";
import { useApp } from "@/lib/store";
import { isLive } from "@/lib/summary";
import type { MatchResult } from "@/lib/types";
import { JOB_STATUS } from "../employer/status";
import { STATUS } from "../passport/SupportStatus";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { WhyMatch } from "./WhyMatch";

const KIND = {
  aid: { label: "Support", Icon: HandHeart }, scholarship: { label: "Scholarship", Icon: GraduationCap },
  grant: { label: "University grant", Icon: GraduationCap }, job: { label: "Verified job", Icon: Briefcase },
};

export function ProgrammeCard({ match }: { match: MatchResult }) {
  const { apply, myCases, myJobs, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const { programme: p, results, eligible } = match;
  const existing = myCases.find((c) => c.programmeId === p.id && isLive(c));
  const job = myJobs.find((a) => a.jobId === p.id);
  const { label, Icon } = KIND[p.kind];
  const passed = results.length - match.failed;
  const privateNeed = p.kind === "aid" && !eligible;
  return (
    <motion.li layout initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.14 } }} transition={SETTLE} className="glass flex flex-col rounded-[28px] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-semibold text-soft"><Icon size={17} aria-hidden />{label}</span>
        {job ? <Pill tone={JOB_STATUS[job.status].tone}>{JOB_STATUS[job.status].label}</Pill> : existing ? <Pill tone={STATUS[existing.status].tone}>{STATUS[existing.status].label}</Pill> : eligible ? <Pill tone="leaf"><BadgeCheck size={14} aria-hidden /> You qualify</Pill> : <Pill>{privateNeed ? "By private request" : `${passed} of ${results.length} rules met`}</Pill>}
      </div>
      <h3 className="mt-3 text-xl font-extrabold">{p.title}</h3>
      <p className="text-sm text-soft">{p.provider}</p>
      <p className="mt-3 text-lg font-bold text-leaf">{p.award}</p>
      <p className="text-sm text-soft">{p.awardNote}. Closes in {p.closesInDays} days.</p>
      <p className="mt-3 text-[15px]">{p.summary}</p>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={detailsId} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SETTLE} className="overflow-hidden">
            <div className={`mt-4 rounded-3xl p-4 ${eligible ? "bg-mint/60" : "glass-inset"}`}><WhyMatch results={results} /></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        <button type="button" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-1.5 text-sm font-bold text-leaf">
          {eligible ? "Why you match" : "What it needs"}<motion.span animate={{ rotate: open ? 180 : 0 }} transition={SETTLE}><ChevronDown size={17} aria-hidden /></motion.span>
        </button>
        {existing || job ? <LiquidButton size="sm" tone="clear" onClick={() => dispatch({ type: "view", view: job ? "pathways" : "passport" })}>See status</LiquidButton>
          : eligible ? <LiquidButton data-mood="excited" size="sm" aria-label={`Apply for ${p.title} in one tap`} onClick={() => apply(p.id)}><Zap size={15} fill="currentColor" aria-hidden /> Apply in one tap</LiquidButton>
          : privateNeed && <LiquidButton size="sm" tone="clear" onClick={() => dispatch({ type: "view", view: "support" })}>Ask privately</LiquidButton>}
      </div>
    </motion.li>
  );
}
