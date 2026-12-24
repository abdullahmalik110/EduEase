"use client";

import { AnimatePresence, motion } from "framer-motion";
import { COMPLAINT_KINDS } from "@/data/schools";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { COMPLAINT_STATUS, ComplaintTrail } from "../school/ComplaintTrail";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Timer } from "../ui/Timer";
import { AnswerBox } from "./AnswerBox";

const ORDER = { sent: 0, working: 1, answered: 2, closed: 3 };

export function ConcernsView() {
  const { state } = useApp();
  const school = schoolOf(state);
  // Complaints about safety or staff never appear here. They are with the district officer.
  const rows = state.complaints.filter((c) => c.schoolId === school.id && c.handler === "school").sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.dueAt - b.dueAt);
  return (
    <>
      <h1 className="text-[32px] leading-tight font-extrabold sm:text-4xl">Complaints</h1>
      <p className="mt-1 max-w-2xl text-lg text-soft">Only the student can close a complaint. If your answer doesn't solve it, it goes to the district officer.</p>
      <ul className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <AnimatePresence initial={false}>
          {rows.map((c) => (
            <motion.li layout key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={SETTLE} className="glass rounded-[28px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-sm font-semibold">{c.id}</span>{c.status === "sent" || c.status === "working" ? <Timer dueAt={c.dueAt} /> : <Pill tone={COMPLAINT_STATUS[c.status].tone}>{c.status === "answered" ? "Waiting for the student" : "Solved"}</Pill>}</div>
              <h2 className="mt-2 text-lg font-extrabold">{COMPLAINT_KINDS[c.kind].label}</h2>
              <p className="text-[15px]">{c.detail}</p>
              <p className="mt-1 text-sm text-soft">From: {c.authorName}</p>
              <ComplaintTrail complaint={c} />
              <AnswerBox complaint={c} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
