"use client";

import { motion } from "framer-motion";
import { School, TriangleAlert } from "lucide-react";
import { useApp } from "@/lib/store";
import type { SchoolTask } from "@/lib/types";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Timer } from "../ui/Timer";

export function TaskRow({ task }: { task: SchoolTask }) {
  const { dispatch } = useApp();
  const set = (status: SchoolTask["status"]) => dispatch({ type: "task", id: task.id, status, now: Date.now() });
  const grievance = task.kind === "grievance";
  return (
    <motion.li layout transition={SETTLE} className={`border-b border-[#dbe5f0]/80 py-4 last:border-0 last:pb-0 ${task.status === "done" ? "opacity-65" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-semibold text-soft">{grievance ? <TriangleAlert size={16} aria-hidden /> : <School size={16} aria-hidden />}{grievance ? "Grievance" : "School check"}</span>
        <motion.span key={task.status} initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={LIQUID}>{task.status === "done" ? <Pill tone="leaf">{grievance ? "Resolved" : "Verified"}</Pill> : <Timer dueAt={task.dueAt} />}</motion.span>
      </div>
      <p className="mt-1.5 font-bold">{task.title}</p>
      <p className="text-[15px] text-soft">{task.school}. {task.detail}</p>
      {task.status === "escalated" && <p className="mt-1 text-sm font-semibold text-amber-ink">With the district officer</p>}
      {task.status !== "done" && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          <LiquidButton size="sm" aria-label={`${grievance ? "Resolve" : "Verify"}: ${task.title}`} onClick={() => set("done")}>{grievance ? "Mark resolved" : "Verify school"}</LiquidButton>
          {task.status === "open" && <LiquidButton size="sm" tone="clear" aria-label={`Escalate: ${task.title}`} onClick={() => set("escalated")}>Escalate</LiquidButton>}
        </div>
      )}
    </motion.li>
  );
}
