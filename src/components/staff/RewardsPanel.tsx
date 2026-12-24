"use client";

import { useState, type FormEvent } from "react";
import { TEACHER_AWARDS, POINT_RULES } from "@/data/rewards";
import { formatNumber } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { personName } from "@/lib/summary";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";

type Award = (typeof TEACHER_AWARDS)[number];

export function RewardsPanel() {
  const { state, dispatch } = useApp();
  const school = schoolOf(state);
  const [personId, setPersonId] = useState(school.roster[0]!.id);
  const [rule, setRule] = useState<Award>("month");
  const [note, setNote] = useState("");
  const waiting = state.orders.filter((o) => (o.status === "ready" || o.status === "approved") && o.studentId && state.students[o.studentId].schoolId === school.id);
  const ready = rule !== "certificate" || note.trim() !== "";
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    dispatch({ type: "award", personId, rule, note, now: Date.now() });
    setNote("");
  }
  return (
    <Stagger className="grid gap-5">
      <Glass>
        <h2 className="text-xl font-bold">Hand over rewards</h2>
        {waiting.length === 0 ? <p className="mt-2 text-soft">Nothing to hand over. Rewards appear here when a student gets one.</p> : (
          <ul className="mt-2">{waiting.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dbe5f0]/80 py-3.5 last:border-0 last:pb-0">
              <span><span className="block font-bold">{o.title}, {personName(o.studentId!)}</span><span className="text-[15px] text-soft">Ask for the code <strong className="font-mono text-ink">{o.id}</strong></span></span>
              <LiquidButton size="sm" aria-label={`Handed over ${o.id}`} onClick={() => dispatch({ type: "order-given", id: o.id, now: Date.now() })}>Handed over</LiquidButton>
            </li>
          ))}</ul>
        )}
      </Glass>
      <Glass>
        <form onSubmit={submit} className="grid gap-5">
          <h2 className="text-xl font-bold">Give an award</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="aw-person" className="mb-2 block font-bold">Student</label><select id="aw-person" className="field" value={personId} onChange={(e) => setPersonId(e.target.value)}>{school.roster.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div><label htmlFor="aw-rule" className="mb-2 block font-bold">For</label><select id="aw-rule" className="field" value={rule} onChange={(e) => setRule(e.target.value as Award)}>{TEACHER_AWARDS.map((r) => <option key={r} value={r}>{POINT_RULES[r].label}</option>)}</select></div>
          </div>
          {rule === "certificate" && <div><label htmlFor="aw-note" className="mb-2 block font-bold">Name of the certificate or prize</label><input id="aw-note" className="field" maxLength={60} value={note} onChange={(e) => setNote(e.target.value)} /></div>}
          <LiquidButton type="submit" size="lg" disabled={!ready}>Give {formatNumber(state.pointRules[rule])} points</LiquidButton>
        </form>
      </Glass>
    </Stagger>
  );
}
