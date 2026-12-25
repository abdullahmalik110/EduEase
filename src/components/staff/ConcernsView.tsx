"use client";

import { AnimatePresence } from "framer-motion";
import { issuesOf } from "@/lib/complaints";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { isOpen } from "@/lib/summary";
import { Heading } from "../ui/Heading";
import { ComplaintCard } from "./ComplaintCard";
import { IssueCard } from "./IssueCard";
import { PassToTeacher } from "../principal/PassToTeacher";

export function ConcernsView() {
  const { state } = useApp();
  const school = schoolOf(state);
  // Complaints about safety or staff never appear here. They are with the district officer.
  const all = state.complaints.filter((c) => c.schoolId === school.id && c.handler === "school");
  const issues = issuesOf(all);
  const done = all.filter((c) => !isOpen(c)).sort((a, b) => Number(a.status === "closed") - Number(b.status === "closed") || b.events.at(-1)!.at - a.events.at(-1)!.at);
  return (
    <>
      <Heading title="Complaints">The most urgent come first, and reports of the same issue are kept together. Only the student can close a complaint. If your answer doesn&apos;t solve it, it goes to the district officer.</Heading>
      {issues.length === 0 && <p className="glass mt-6 max-w-2xl rounded-[28px] p-6 text-soft">No complaints are waiting for an answer.</p>}
      <ul className="mt-6 grid items-start gap-5 xl:grid-cols-2">
        <AnimatePresence initial={false}>
          {issues.map((i) => <IssueCard key={i.reports.map((c) => c.id).sort()[0]} issue={i} mine />)}
          {done.map((c) => <ComplaintCard key={`done-${c.id}`} complaint={c} />)}
        </AnimatePresence>
      </ul>
      <PassToTeacher />
    </>
  );
}
