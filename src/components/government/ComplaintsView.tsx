"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { COMPLAINT_KINDS, SCHOOLS } from "@/data/schools";
import { useApp } from "@/lib/store";
import { isOpen } from "@/lib/summary";
import type { Complaint } from "@/lib/types";
import { COMPLAINT_STATUS, ComplaintTrail } from "../school/ComplaintTrail";
import { AnswerBox } from "../staff/AnswerBox";
import { Heading } from "../ui/Heading";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";
import { Timer } from "../ui/Timer";

type Tab = "district" | "school" | "closed";

export function ComplaintsView() {
  const { state } = useApp();
  const lists: Record<Tab, Complaint[]> = {
    district: state.complaints.filter((c) => c.handler === "district" && c.status !== "closed"),
    school: state.complaints.filter((c) => c.handler === "school" && c.status !== "closed"),
    closed: state.complaints.filter((c) => c.status === "closed"),
  };
  const [tab, setTab] = useState<Tab>(lists.district.length ? "district" : "school");
  const rows = [...lists[tab]].sort((a, b) => a.dueAt - b.dueAt);
  return (
    <>
      <Heading title="Problems students report">You answer the ones about safety or staff, and the ones a school didn&apos;t solve.</Heading>
      <div className="mt-3"><Segmented id="complaint-chip" kind="chips" label="Filter complaints" value={tab} onChange={setTab} options={[
        { value: "district", label: "With you", count: lists.district.length }, { value: "school", label: "With schools", count: lists.school.length }, { value: "closed", label: "Solved", count: lists.closed.length }]} /></div>
      {rows.length === 0 && <p className="glass mt-2 rounded-[28px] p-6 text-soft">Nothing here now.</p>}
      <ul className="mt-2 grid items-start gap-5 lg:grid-cols-2">
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((c) => (
            <motion.li layout key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={SETTLE} className="glass rounded-[28px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-sm font-semibold">{c.id}</span>{isOpen(c) ? <Timer dueAt={c.dueAt} /> : <Pill tone={COMPLAINT_STATUS[c.status].tone}>{c.status === "answered" ? "Waiting for the student" : "Solved"}</Pill>}</div>
              <h2 className="mt-2 text-lg font-extrabold">{COMPLAINT_KINDS[c.kind].label}</h2>
              <p className="text-[15px]">{c.detail}</p>
              <p className="mt-1 text-sm text-soft">{c.authorName}, {SCHOOLS[c.schoolId].name}</p>
              <ComplaintTrail complaint={c} />
              {c.handler === "district" && <AnswerBox complaint={c} />}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
