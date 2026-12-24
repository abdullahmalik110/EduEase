"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Eye, EyeOff, MapPin } from "lucide-react";
import { useState } from "react";
import { formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import { isPending } from "@/lib/summary";
import type { SupportCase } from "@/lib/types";
import { DeclineBox } from "./DeclineBox";
import { STATUS } from "../passport/SupportStatus";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";
import { Timer } from "../ui/Timer";

type Filter = "pending" | "hardship" | "application" | "decided";

export function RequestsView() {
  const { state } = useApp();
  const [filter, setFilter] = useState<Filter>("pending");
  const lists: Record<Filter, SupportCase[]> = {
    pending: state.cases.filter(isPending),
    hardship: state.cases.filter((c) => isPending(c) && c.kind === "hardship"),
    application: state.cases.filter((c) => isPending(c) && c.kind === "application"),
    decided: state.cases.filter((c) => !isPending(c)),
  };
  // The demo student's own live case stays on top, then the least time left.
  const rows = [...lists[filter]].sort((a, b) => Number(!!b.studentId) - Number(!!a.studentId) || a.dueAt - b.dueAt);
  return (
    <>
      <Heading title="Requests to decide">A person makes every decision here, and each one is recorded.</Heading>
      <div className="mt-3">
        <Segmented id="queue-chip" kind="chips" label="Filter requests" value={filter} onChange={setFilter}
          options={[{ value: "pending", label: "Pending", count: lists.pending.length }, { value: "hardship", label: "Hardship", count: lists.hardship.length }, { value: "application", label: "Awards", count: lists.application.length }, { value: "decided", label: "Decided", count: lists.decided.length }]} />
      </div>
      {rows.length === 0 && <p className="glass mt-2 rounded-[28px] p-6 text-soft">{filter === "decided" ? "No decisions yet." : "The queue is clear."}</p>}
      <ul className="mt-2 grid items-start gap-5 lg:grid-cols-2"><AnimatePresence mode="popLayout" initial={false}>{rows.map((c) => <CaseCard key={c.id} item={c} />)}</AnimatePresence></ul>
    </>
  );
}

function CaseCard({ item: c }: { item: SupportCase }) {
  const { dispatch } = useApp();
  const pending = isPending(c);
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
          <DeclineBox label={c.ticket} reasons={["The record does not match the request", "Already helped by another programme", "The visit could not confirm the need"]} onDecline={(reason) => dispatch({ type: "case-decline", id: c.id, reason, now: Date.now() })} />
        </div>
      )}
    </motion.li>
  );
}
