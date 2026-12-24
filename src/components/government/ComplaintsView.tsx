"use client";

import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import { issuesOf } from "@/lib/complaints";
import { useApp } from "@/lib/store";
import { isOpen } from "@/lib/summary";
import type { Complaint } from "@/lib/types";
import { ComplaintCard } from "../staff/ComplaintCard";
import { IssueCard } from "../staff/IssueCard";
import { Heading } from "../ui/Heading";
import { Segmented } from "../ui/Segmented";

type Tab = "district" | "school" | "closed";

export function ComplaintsView() {
  const { state } = useApp();
  const lists: Record<Tab, Complaint[]> = {
    district: state.complaints.filter((c) => c.handler === "district" && c.status !== "closed"),
    school: state.complaints.filter((c) => c.handler === "school" && c.status !== "closed"),
    closed: state.complaints.filter((c) => c.status === "closed"),
  };
  const [tab, setTab] = useState<Tab>(lists.district.length ? "district" : "school");
  const issues = issuesOf(lists[tab]);
  const done = lists[tab].filter((c) => !isOpen(c));
  return (
    <>
      <Heading title="Problems students report">The most urgent come first, and reports of the same issue are kept together. You answer the ones about safety or staff, and the ones a school didn&apos;t solve.</Heading>
      <div className="mt-3"><Segmented id="complaint-chip" kind="chips" label="Filter complaints" value={tab} onChange={setTab} options={[
        { value: "district", label: "With you", count: lists.district.length }, { value: "school", label: "With schools", count: lists.school.length }, { value: "closed", label: "Solved", count: lists.closed.length }]} /></div>
      {lists[tab].length === 0 && <p className="glass mt-2 rounded-[28px] p-6 text-soft">Nothing here now.</p>}
      <ul className="mt-2 grid items-start gap-5 xl:grid-cols-2">
        <AnimatePresence initial={false} mode="popLayout">
          {issues.map((i) => <IssueCard key={i.reports.map((c) => c.id).sort()[0]} issue={i} showSchool mine={tab === "district"} />)}
          {done.map((c) => <ComplaintCard key={`done-${c.id}`} complaint={c} showSchool />)}
        </AnimatePresence>
      </ul>
    </>
  );
}
