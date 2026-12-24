"use client";

import { motion } from "framer-motion";
import { COMPLAINT_KINDS, SCHOOLS } from "@/data/schools";
import type { Complaint } from "@/lib/types";
import { COMPLAINT_STATUS, ComplaintTrail } from "../school/ComplaintTrail";
import { EvidenceList } from "../school/EvidenceList";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";

/** A complaint that has been answered or solved. Open ones are shown as an IssueCard. */
export function ComplaintCard({ complaint: c, showSchool = false }: { complaint: Complaint; showSchool?: boolean }) {
  return (
    <motion.li layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={SETTLE} className="glass rounded-[28px] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-sm font-semibold">{c.id}</span><Pill tone={COMPLAINT_STATUS[c.status].tone}>{c.status === "answered" ? "Waiting for the student" : "Solved"}</Pill></div>
      <h2 className="mt-2 text-lg font-extrabold">{COMPLAINT_KINDS[c.kind].label}</h2>
      <p className="text-[15px]">{c.detail}</p>
      <p className="mt-1 text-sm text-soft">From: {c.authorName}{showSchool && `, ${SCHOOLS[c.schoolId].name}`}</p>
      <EvidenceList items={c.evidence} />
      <ComplaintTrail complaint={c} />
    </motion.li>
  );
}
