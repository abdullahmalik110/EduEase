"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Landmark, RotateCcw, School } from "lucide-react";
import { useState, type FormEvent } from "react";
import { COMPLAINT_KINDS } from "@/data/schools";
import { triage } from "@/lib/agent";
import { useApp } from "@/lib/store";
import type { Complaint, ComplaintKind } from "@/lib/types";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Timer } from "../ui/Timer";
import { COMPLAINT_STATUS, ComplaintTrail } from "./ComplaintTrail";

export function ComplaintsPanel() {
  const { state, student, dispatch } = useApp();
  const [kind, setKind] = useState<ComplaintKind>("teaching");
  const [detail, setDetail] = useState("");
  const [hideName, setHideName] = useState(true);
  const mine = state.complaints.filter((c) => c.studentId === student.id);
  const danger = triage(detail).safety;
  const direct = COMPLAINT_KINDS[kind].direct || danger;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (detail.trim().length < 10) return;
    dispatch({ type: "complaint-add", kind: danger && !COMPLAINT_KINDS[kind].direct ? "safety" : kind, detail, hideName, now: Date.now() });
    setDetail("");
  }

  return (
    <Stagger data-mood="caring" className="grid items-start gap-5 lg:grid-cols-12">
      <Glass className="lg:col-span-6">
        <h2 className="text-xl font-bold">Make a complaint</h2>
        <form onSubmit={submit} className="mt-4 grid gap-5">
          <fieldset>
            <legend className="mb-2 font-bold">What is it about?</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {(Object.keys(COMPLAINT_KINDS) as ComplaintKind[]).map((k) => {
                const on = k === kind;
                return (
                  <motion.label key={k} whileTap={{ scaleX: 1.03, scaleY: 0.95 }} transition={LIQUID} className="glass-inset relative block cursor-pointer rounded-3xl px-4 py-3 has-focus-visible:outline-3 has-focus-visible:outline-leaf/60">
                    <input type="radio" name="kind" className="sr-only" checked={on} onChange={() => setKind(k)} />
                    {on && <motion.span layoutId="kind-bubble" transition={LIQUID} className="absolute inset-0 rounded-3xl bg-mint ring-2 ring-leaf" />}
                    <span className="relative block text-[15px] font-semibold">{COMPLAINT_KINDS[k].label}</span><span className="relative block text-sm text-soft">{COMPLAINT_KINDS[k].hint}</span>
                  </motion.label>
                );
              })}
            </div>
          </fieldset>
          <div><label htmlFor="complaint" className="mb-2 block font-bold">What happened?</label><textarea id="complaint" data-private rows={4} required minLength={10} maxLength={500} value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Say what, where and since when" className="field resize-none" /></div>
          {danger && <p role="status" className="rounded-3xl bg-rose-tint p-4 text-[15px]"><strong className="text-rose-ink">In danger now? Call 1122, or 1121 for child protection.</strong> This will go to the district officer, not your school.</p>}
          <label className="flex cursor-pointer items-start gap-3 text-[15px]"><input type="checkbox" checked={hideName} onChange={(e) => setHideName(e.target.checked)} className="mt-0.5 size-6 shrink-0 accent-leaf" /><span><strong>Hide my name.</strong> <span className="text-soft">Whoever answers sees only “A student”.</span></span></label>
          <p className="flex items-center gap-2 text-[15px] font-semibold text-leaf-deep">{direct ? <Landmark size={18} aria-hidden /> : <School size={18} aria-hidden />}{direct ? "Goes to the district officer. Answer within 24 hours." : "Goes to your school. Answer within 72 hours."}</p>
          <LiquidButton type="submit" size="lg" disabled={detail.trim().length < 10}>Send complaint</LiquidButton>
        </form>
      </Glass>
      <Glass className="lg:col-span-6">
        <h2 className="text-xl font-bold">Your complaints</h2>
        {mine.length === 0 && <p className="mt-2 text-soft">None so far.</p>}
        <ul className="mt-3 grid gap-4"><AnimatePresence initial={false}>{mine.map((c) => <MyComplaint key={c.id} complaint={c} />)}</AnimatePresence></ul>
      </Glass>
    </Stagger>
  );
}

function MyComplaint({ complaint: c }: { complaint: Complaint }) {
  const { dispatch } = useApp();
  const { label, tone } = COMPLAINT_STATUS[c.status];
  const act = (type: "complaint-close" | "complaint-reopen") => dispatch({ type, id: c.id, now: Date.now() });
  const district = c.handler === "district";
  return (
    <motion.li layout initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={SETTLE} className="glass-inset rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-sm font-semibold">{c.id}</span><Pill tone={tone}>{label}</Pill></div>
      <p className="mt-2 font-bold">{COMPLAINT_KINDS[c.kind].label}</p>
      <p className="text-[15px]">{c.detail}</p>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-soft">With {c.status === "closed" ? "nobody, it is closed" : district ? "the district officer" : "your school"}{(c.status === "sent" || c.status === "working") && <Timer dueAt={c.dueAt} />}</p>
      <ComplaintTrail complaint={c} />
      {c.status === "answered" && (
        <div className="mt-4">
          <p className="mb-3 font-bold">Is it solved?</p>
          <div className="flex flex-wrap gap-3">
            <LiquidButton size="sm" className="flex-auto" onClick={() => act("complaint-close")}><Check size={17} strokeWidth={3} aria-hidden /> Yes, close it</LiquidButton>
            <LiquidButton size="sm" tone="clear" className="flex-auto" onClick={() => act("complaint-reopen")}><RotateCcw size={16} aria-hidden /> No, send it higher</LiquidButton>
          </div>
        </div>
      )}
    </motion.li>
  );
}
