"use client";

import { Check, FileText, PhoneCall, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { accountById } from "@/data/schools";
import { answerNote, canApprove, checkReport, decideLeave, family, leaveStage, logCall, type LeaveRequest } from "@/lib/family";
import { formatAgo } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";

/** Notes and leave requests from parents of this class. */
export function FamilyPanel() {
  const { state } = useApp();
  const school = schoolOf(state);
  const now = useNow();
  const me = state.account ? accountById(state.account).name : "Teacher";
  const { notes, leaves } = family.use();
  const myNotes = notes.filter((n) => n.school === school.id);
  const myLeaves = leaves.filter((l) => l.school === school.id);
  const [answer, setAnswer] = useState<Record<string, string>>({});
  const childName = (id: string) => school.roster.find((p) => p.id === id)?.name ?? id;
  return (
    <>
      <Glass className="mt-6">
        <h2 className="text-xl font-bold">Leave requests from parents</h2>
        <p className="text-[15px] text-soft">Check the report, call the parent to confirm it is really their request, then decide.</p>
        <ul className="mt-4 grid gap-3">{myLeaves.map((l) => <LeaveItem key={l.id} l={l} me={me} child={childName(l.studentId)} phone={state.students[l.studentId]?.guardian.phoneMasked ?? ""} now={now} />)}</ul>
        {myLeaves.length === 0 && <p className="mt-3 text-soft">None yet.</p>}
      </Glass>
      <Glass className="mt-6">
        <h2 className="text-xl font-bold">Messages from parents</h2>
        <ul className="mt-3 grid gap-3">
          {myNotes.map((n) => (
            <li key={n.id} className="glass-inset rounded-3xl p-4 text-[15px]">
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{n.from} · parent of {childName(n.studentId)}</p>{n.callMe && <Pill tone={n.called ? "plain" : "rose"}>{n.called ? "Called back" : "Wants a call"}</Pill>}</div>
              <p className="text-sm text-soft">{formatAgo(n.at, now)}</p>
              {n.text && <p className="mt-1" dir="auto">{n.text}</p>}
              {n.answeredAt ? <p className="mt-2 rounded-2xl bg-mint/70 p-3" dir="auto"><strong>You:</strong> {n.answer ?? (n.called ? "Called back." : "Seen.")}</p> : (
                <form className="mt-2 grid gap-2" onSubmit={(e) => { e.preventDefault(); answerNote(n.id, answer[n.id] ?? "", false); }}>
                  <label htmlFor={`ans-${n.id}`} className="sr-only">Answer</label>
                  <input id={`ans-${n.id}`} className="field" dir="auto" value={answer[n.id] ?? ""} onChange={(e) => setAnswer({ ...answer, [n.id]: e.target.value })} placeholder="Your answer to the parent" />
                  <div className="flex flex-wrap gap-2">
                    <LiquidButton type="submit" size="sm" disabled={!answer[n.id]?.trim()}>Send answer</LiquidButton>
                    {n.callMe && <LiquidButton type="button" size="sm" tone="clear" onClick={() => answerNote(n.id, answer[n.id] ?? "", true)}><PhoneCall size={15} aria-hidden /> I called them back</LiquidButton>}
                  </div>
                </form>
              )}
            </li>
          ))}
        </ul>
        {myNotes.length === 0 && <p className="mt-3 text-soft">None yet.</p>}
      </Glass>
    </>
  );
}

function LeaveItem({ l, me, child, phone, now }: { l: LeaveRequest; me: string; child: string; phone: string; now: number }) {
  const [callNote, setCallNote] = useState("");
  const [note, setNote] = useState("");
  const done = !!l.decision;
  return (
    <li className="glass-inset rounded-3xl p-4 text-[15px]">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{child}: {l.first === l.last ? l.first : `${l.first} to ${l.last}`}</p><Pill tone={l.decision?.approved === false || l.report?.ok === false || l.call?.confirmed === false ? "rose" : "plain"}>{leaveStage(l)}</Pill></div>
      <p className="text-sm text-soft">From {l.from} · {formatAgo(l.at, now)}</p>
      <p className="mt-1" dir="auto">{l.reason}</p>
      <div className="mt-3 rounded-2xl bg-white/50 p-3">
        <p className="flex items-center gap-2 font-semibold"><ShieldCheck size={16} className="text-leaf" aria-hidden /> 1. Check the report</p>
        {l.files.length === 0 ? <p className="text-sm text-soft">No report attached. Confirm on the call instead.</p> : (
          <div className="mt-2 grid gap-2">
            {l.files.map((f) => f.type.startsWith("image/") && f.data.startsWith("data:image/") ? (
              <img key={f.name} src={f.data} alt={`Report attached: ${f.name}`} className="max-h-72 rounded-xl border border-[#dbe5f0] object-contain" />
            ) : (
              <a key={f.name} href={f.data.startsWith("data:application/pdf") ? f.data : undefined} download={f.name.replace(/[^\w.\- ]/g, "_")} className="flex items-center gap-2 font-semibold text-leaf"><FileText size={16} aria-hidden /> Download {f.name}</a>
            ))}
            {!l.report && !done && <div className="flex flex-wrap gap-2"><LiquidButton size="sm" onClick={() => checkReport(l.id, true, me)}><Check size={15} aria-hidden /> Report looks genuine</LiquidButton><LiquidButton size="sm" tone="clear" onClick={() => checkReport(l.id, false, me)}><X size={15} aria-hidden /> Doubtful</LiquidButton></div>}
            {l.report && <p className="text-sm">{l.report.ok ? "Checked" : "Marked doubtful"} by {l.report.by}</p>}
          </div>
        )}
      </div>
      <div className="mt-2 rounded-2xl bg-white/50 p-3">
        <p className="flex items-center gap-2 font-semibold"><PhoneCall size={16} className="text-leaf" aria-hidden /> 2. Call {l.from} on {phone}</p>
        <p className="text-sm text-soft">Ask whether they sent this request. In this demo no call is made; you record what they said.</p>
        {l.call ? <p className="mt-1 text-sm">{l.call.confirmed ? "Parent confirmed" : "Parent did not confirm"}{l.call.note ? `: ${l.call.note}` : ""}</p> : !done && (
          <div className="mt-2 grid gap-2">
            <label htmlFor={`call-${l.id}`} className="sr-only">What the parent said</label>
            <input id={`call-${l.id}`} className="field" dir="auto" value={callNote} onChange={(e) => setCallNote(e.target.value)} placeholder="What the parent said (optional)" />
            <div className="flex flex-wrap gap-2"><LiquidButton size="sm" onClick={() => logCall(l.id, true, callNote, me)}>Parent confirmed</LiquidButton><LiquidButton size="sm" tone="clear" onClick={() => logCall(l.id, false, callNote, me)}>Did not confirm</LiquidButton></div>
          </div>
        )}
      </div>
      <div className="mt-2 rounded-2xl bg-white/50 p-3">
        <p className="font-semibold">3. Decide</p>
        {l.decision ? <p className="text-sm">{l.decision.approved ? "Approved" : "Refused"} by {l.decision.by}{l.decision.note ? `: ${l.decision.note}` : ""}</p> : (
          <div className="mt-2 grid gap-2">
            <label htmlFor={`dec-${l.id}`} className="sr-only">Note to the parent</label>
            <input id={`dec-${l.id}`} className="field" dir="auto" value={note} onChange={(e) => setNote(e.target.value)} placeholder="A note to the parent (optional)" />
            <div className="flex flex-wrap gap-2"><LiquidButton size="sm" disabled={!canApprove(l)} onClick={() => decideLeave(l.id, true, me, note)}>Approve leave</LiquidButton><LiquidButton size="sm" tone="clear" onClick={() => decideLeave(l.id, false, me, note)}>Refuse</LiquidButton></div>
            {!canApprove(l) && <p className="text-sm text-soft">Approve opens once the parent confirms on the call{l.files.length ? " and the report is checked" : ""}.</p>}
          </div>
        )}
      </div>
    </li>
  );
}
