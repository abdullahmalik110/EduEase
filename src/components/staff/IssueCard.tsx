"use client";

import { motion } from "framer-motion";
import { ChevronDown, Sparkles, UsersRound } from "lucide-react";
import { useId, useState } from "react";
import { COMPLAINT_KINDS, SCHOOLS } from "@/data/schools";
import { URGENCIES, URGENCY, type Issue } from "@/lib/complaints";
import { formatAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { Complaint, Urgency } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { ComplaintTrail } from "../school/ComplaintTrail";
import { EvidenceList } from "../school/EvidenceList";
import { UrgencyPill } from "../school/UrgencyPill";
import { SETTLE } from "../ui/motion";
import { Timer } from "../ui/Timer";
import { AnswerBox } from "./AnswerBox";

interface Props { issue: Issue; /** The officer reads about many schools, a school only about itself. */ showSchool?: boolean; /** False when someone else has to answer. */ mine: boolean }

/** One issue, with every open complaint about it. One answer reaches all of the students. */
export function IssueCard({ issue, showSchool = false, mine }: Props) {
  const { lead, reports, students, urgency, raised, dueAt } = issue;
  const [all, setAll] = useState(false);
  const listId = useId();
  const others = reports.slice(1);
  const byPerson = reports.find((c) => c.urgencyBy === "person");
  return (
    <motion.li layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={SETTLE} className={`glass rounded-[28px] p-5 sm:p-6 ${urgency === "emergency" ? "ring-2 ring-rose-ink/50" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="flex flex-wrap items-center gap-2.5"><UrgencyPill urgency={urgency} /><span className="font-mono text-sm font-semibold">{lead.id}</span></span><Timer dueAt={dueAt} /></div>
      <h2 className="mt-3 text-lg font-extrabold">{COMPLAINT_KINDS[lead.kind].label}</h2>
      <p className="text-[15px]">{lead.detail}</p>
      <p className="mt-1 text-sm text-soft">From: {lead.authorName}{showSchool && `, ${SCHOOLS[lead.schoolId].name}`}</p>
      <EvidenceList items={lead.evidence} />

      {students > 1 && (
        <div className="mt-4 rounded-3xl bg-amber-tint/70 px-4 py-3">
          <p className="flex items-center gap-2 font-bold text-amber-ink"><UsersRound size={18} className="shrink-0" aria-hidden /> {students} students report this</p>
          {raised && <p className="text-[15px]">Moved up to {URGENCY[urgency].label} because so many report it.</p>}
        </div>
      )}
      {others.length > 0 && (
        <>
          <button type="button" aria-expanded={all} aria-controls={listId} onClick={() => setAll(!all)} className="mt-1 flex min-h-11 items-center gap-1.5 text-sm font-bold text-leaf">{all ? "Hide" : "Read"} the other {others.length === 1 ? "report" : `${others.length} reports`}<ChevronDown size={17} className={`transition-transform ${all ? "rotate-180" : ""}`} aria-hidden /></button>
          <ul id={listId} hidden={!all} className="grid gap-3">{others.map((c) => <OtherReport key={c.id} complaint={c} />)}</ul>
        </>
      )}

      <div className="glass-inset mt-4 rounded-3xl px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-bold"><Sparkles size={16} className="text-leaf" aria-hidden /> {byPerson ? `${URGENCY[byPerson.urgency].label} was set by a person` : "Why the AI chose this urgency"}</p>
        {!byPerson && <p className="mt-0.5 text-[15px]">{lead.urgencyWhy.join(". ")}.</p>}
        {mine && <ChangeUrgency reports={reports} urgency={urgency} name={lead.id} />}
      </div>
      <ComplaintTrail complaint={lead} />
      {mine && <AnswerBox reports={reports} />}
    </motion.li>
  );
}

function OtherReport({ complaint: c }: { complaint: Complaint }) {
  const now = useNow();
  return (
    <li className="glass-inset rounded-3xl px-4 py-3">
      <p className="text-sm text-soft"><span className="font-mono font-semibold">{c.id}</span>, {c.authorName}, {formatAgo(c.events[0]!.at, now).toLowerCase()}</p>
      <p className="text-[15px]">{c.detail}</p>
      <EvidenceList items={c.evidence} />
    </li>
  );
}

function ChangeUrgency({ reports, urgency, name }: { reports: Complaint[]; urgency: Urgency; name: string }) {
  const { dispatch } = useApp();
  const id = useId();
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3">
      <label htmlFor={id} className="text-sm text-soft">Not right? Change it</label>
      <select id={id} aria-label={`Urgency of ${name}`} className="field w-auto! py-2!" value={urgency} onChange={(e) => dispatch({ type: "complaint-urgency", ids: reports.map((c) => c.id), urgency: e.target.value as Urgency, now: Date.now() })}>
        {URGENCIES.map((u) => <option key={u} value={u}>{URGENCY[u].label}</option>)}
      </select>
    </div>
  );
}
