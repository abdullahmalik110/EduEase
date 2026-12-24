"use client";

import { motion } from "framer-motion";
import { formatAgo } from "@/lib/format";
import type { Complaint, ComplaintStatus } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { SETTLE } from "../ui/motion";
import type { PillTone } from "../ui/Pill";

export const COMPLAINT_STATUS: Record<ComplaintStatus, { label: string; tone: PillTone }> = {
  sent: { label: "Waiting for an answer", tone: "sky" }, working: { label: "Being fixed", tone: "amber" },
  answered: { label: "Answered", tone: "iris" }, closed: { label: "Solved", tone: "leaf" },
};

export function ComplaintTrail({ complaint }: { complaint: Complaint }) {
  const now = useNow();
  return (
    <ol className="mt-4 grid gap-3 border-l-2 border-leaf/30 pl-4">
      {complaint.events.map((e, i) => (
        <motion.li key={`${e.at}-${i}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={SETTLE} className="relative text-[15px]">
          <span aria-hidden className="absolute top-1.5 -left-[22.5px] size-2.5 rounded-full bg-leaf ring-3 ring-white" />
          <strong>{e.actor}:</strong> {e.text} <span className="text-sm text-soft">{formatAgo(e.at, now)}</span>
        </motion.li>
      ))}
    </ol>
  );
}
