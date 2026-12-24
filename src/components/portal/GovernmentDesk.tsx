"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Eye, EyeOff, MapPin, School, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { SchoolTask, SupportCase } from "@/lib/types";
import { STATUS } from "../passport/SupportStatus";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";
import { Timer } from "../ui/Timer";
import { AnswerBox } from "../staff/AnswerBox";
import { ComplaintTrail } from "../school/ComplaintTrail";
import { COMPLAINT_KINDS, SCHOOLS } from "@/data/schools";

type Filter = "pending" | "hardship" | "application" | "decided";
const PENDING = (c: SupportCase) => c.status === "review" || c.status === "visit";

export function GovernmentDesk() {
  const { state } = useApp();
  const [filter, setFilter] = useState<Filter>("pending");
  const lists: Record<Filter, SupportCase[]> = {
    pending: state.cases.filter(PENDING),
    hardship: state.cases.filter((c) => PENDING(c) && c.kind === "hardship"),
    application: state.cases.filter((c) => PENDING(c) && c.kind === "application"),
    decided: state.cases.filter((c) => !PENDING(c)),
  };
  // The student's own live case stays on top, then the least time left.
  const rows = [...lists[filter]].sort((a, b) => Number(!!b.studentId) - Number(!!a.studentId) || a.dueAt - b.dueAt);
  const tasks = [...state.tasks].sort((a, b) => Number(a.status === "done") - Number(b.status === "done") || a.dueAt - b.dueAt);
  const complaints = state.complaints.filter((c) => c.handler === "district");
  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <section className="lg:col-span-7">
        <h2 className="text-2xl font-extrabold">Requests to decide</h2>
        <Segmented id="queue-chip" kind="chips" label="Filter requests" value={filter} onChange={setFilter}
          options={[{ value: "pending", label: "Pending", count: lists.pending.length }, { value: "hardship", label: "Hardship", count: lists.hardship.length }, { value: "application", label: "Awards", count: lists.application.length }, { value: "decided", label: "Decided", count: lists.decided.length }]} />
        {rows.length === 0 && <p className="glass mt-2 rounded-[28px] p-6 text-soft">{filter === "decided" ? "No decisions yet." : "The queue is clear."}</p>}
        <ul className="mt-2 grid gap-4"><AnimatePresence mode="popLayout" initial={false}>{rows.map((c) => <CaseCard key={c.id} item={c} />)}</AnimatePresence></ul>
      </section>
      <Stagger className="grid gap-6 lg:col-span-5">
        {complaints.length > 0 && (
          <Glass className="ring-2 ring-leaf/60">
            <h2 className="text-xl font-bold">Student complaints</h2>
            <p className="text-[15px] text-soft">About safety or staff, or not solved by the school.</p>
            <ul>
              {complaints.map((c) => (
                <li key={c.id} className="border-b border-[#dbe5f0]/80 py-4 last:border-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-sm font-semibold">{c.id}</span>{c.status === "sent" || c.status === "working" ? <Timer dueAt={c.dueAt} /> : <Pill tone={c.status === "closed" ? "leaf" : "iris"}>{c.status === "closed" ? "Solved" : "Waiting for the student"}</Pill>}</div>
                  <p className="mt-1.5 font-bold">{COMPLAINT_KINDS[c.kind].label}</p>
                  <p className="text-[15px]">{c.detail}</p>
                  <p className="text-sm text-soft">{c.authorName}, {SCHOOLS[c.schoolId].name}</p>
                  <ComplaintTrail complaint={c} />
                  <AnswerBox complaint={c} />
                </li>
              ))}
            </ul>
          </Glass>
        )}
        <Glass>
          <h2 className="text-xl font-bold">Schools and grievances</h2>
          <p className="text-[15px] text-soft">Each has a deadline the public can hold us to.</p>
          <ul className="mt-2">{tasks.map((t) => <TaskRow key={t.id} task={t} />)}</ul>
        </Glass>
      </Stagger>
    </div>
  );
}

function CaseCard({ item: c }: { item: SupportCase }) {
  const { dispatch } = useApp();
  const pending = PENDING(c);
  const act = (type: "case-approve" | "case-visit" | "case-reveal") => dispatch({ type, id: c.id, now: Date.now() });
  return (
    <motion.li layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60, scale: 0.94, transition: { duration: 0.2 } }} transition={SETTLE} className={`glass rounded-[28px] p-5 ${c.studentId ? "ring-2 ring-leaf/60" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-sm font-semibold">{c.ticket}</p>
        <div className="flex flex-wrap gap-2">{c.studentId && <Pill tone="leaf">Sent in this demo</Pill>}{pending ? <Timer dueAt={c.dueAt} /> : <Pill tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Pill>}</div>
      </div>
      <h3 className="mt-2 text-lg font-extrabold">{c.programmeTitle}</h3>
      <p className="text-[15px] text-soft">{c.maskedName}, {c.classLabel}, {c.area}</p>
      {c.tuition + c.stipend > 0 && <p className="mt-1 text-[15px] font-semibold">{[c.tuition && `${formatPkr(c.tuition)} fees`, c.stipend && `${formatPkr(c.stipend)} stipend`].filter(Boolean).join(" and ")}{c.programmeId === "stem-talent" ? ", once" : " a month"}</p>}
      {c.sealed && (
        <div className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-3xl px-4 py-2 ${c.revealed ? "bg-amber-tint/70" : "bg-lilac/70"}`}>
          {c.revealed ? <Eye size={17} className="text-amber-ink" aria-hidden /> : <EyeOff size={17} className="text-iris" aria-hidden />}
          <p className="min-w-40 flex-1 text-[15px]">{c.revealed ? <><strong>{c.sealed}.</strong> <span className="text-soft">Opening logged.</span></> : <><strong className="font-mono text-sm">{c.tag}</strong> Support {c.tier}, reason sealed</>}</p>
          {!c.revealed && <button type="button" onClick={() => act("case-reveal")} aria-label={`Open the sealed reason for ${c.ticket}`} className="min-h-11 text-sm font-bold text-[#473a9e] underline-offset-4 hover:underline">Open and log</button>}
        </div>
      )}
      {c.status === "visit" && <p className="mt-3 flex items-center gap-2 text-[15px] font-semibold text-amber-ink"><MapPin size={16} aria-hidden /> Field officer assigned. Approve after the visit.</p>}
      {pending && (
        <div className="mt-4 flex flex-wrap gap-3">
          <LiquidButton className="flex-auto whitespace-nowrap" aria-label={`Approve ${c.ticket}`} onClick={() => act("case-approve")}><Check size={18} strokeWidth={3} aria-hidden /> Approve</LiquidButton>
          {c.status === "review" && <LiquidButton tone="clear" className="flex-auto whitespace-nowrap" aria-label={`Request a field visit for ${c.ticket}`} onClick={() => act("case-visit")}><MapPin size={17} aria-hidden /> Request field visit</LiquidButton>}
        </div>
      )}
    </motion.li>
  );
}

function TaskRow({ task }: { task: SchoolTask }) {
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
