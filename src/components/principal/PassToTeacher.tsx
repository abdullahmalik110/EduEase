"use client";

import { Send, Undo2 } from "lucide-react";
import { useState } from "react";
import { TEACHERS } from "@/data/principal";
import { COMPLAINT_KINDS } from "@/data/schools";
import { formatAgo } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { routing, sendToTeacher, takeBack } from "@/lib/routing";
import { useApp } from "@/lib/store";
import { isOpen } from "@/lib/summary";
import { useNow } from "@/lib/useNow";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";

/**
 * The principal can pass a complaint to the teacher it is about. The teacher sees it as an issue for them and writes back.
 * The principal still answers the student, and only the student can close it.
 */
export function PassToTeacher() {
  const { state } = useApp();
  const school = schoolOf(state);
  const now = useNow();
  const routed = routing.use();
  const open = state.complaints.filter((c) => c.schoolId === school.id && c.handler === "school" && isOpen(c));
  const [pick, setPick] = useState<Record<string, string>>({});
  const [note, setNote] = useState<Record<string, string>>({});
  if (open.length === 0) return null;
  const teachers = TEACHERS[school.id];
  return (
    <Glass className="mt-6">
      <h2 className="text-xl font-bold">Pass to a teacher</h2>
      <p className="text-[15px] text-soft">If a complaint is about one teacher&apos;s class, send it to them. They see it as an issue for them and reply to you. You still answer the student.</p>
      <ul className="mt-4 grid gap-3">
        {open.map((c) => {
          const r = routed[c.id];
          const who = teachers.find((t) => t.id === r?.teacherId);
          return (
            <li key={c.id} className="glass-inset rounded-3xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{COMPLAINT_KINDS[c.kind].label}</p><Pill tone={c.urgency === "emergency" || c.urgency === "high" ? "rose" : "plain"}>{c.urgency}</Pill></div>
              <p className="mt-1 line-clamp-2 text-[15px]" dir="auto">{c.detail}</p>
              {r && who ? (
                <div className="mt-3 rounded-2xl bg-mint/60 p-3 text-[15px]">
                  <p><strong>Sent to {who.name}</strong> <span className="text-soft">{formatAgo(r.at, now)}</span></p>
                  {r.reply ? <p className="mt-1" dir="auto"><strong>Their reply:</strong> {r.reply}</p> : <p className="mt-1 text-soft">No reply yet.</p>}
                  <button type="button" onClick={() => takeBack(c.id)} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-leaf"><Undo2 size={14} aria-hidden /> Take it back</button>
                </div>
              ) : (
                <form className="mt-3 grid gap-2" onSubmit={(e) => { e.preventDefault(); if (pick[c.id]) sendToTeacher(c.id, pick[c.id]!, note[c.id] ?? ""); }}>
                  <label htmlFor={`pass-${c.id}`} className="sr-only">Teacher</label>
                  <select id={`pass-${c.id}`} className="field" value={pick[c.id] ?? ""} onChange={(e) => setPick({ ...pick, [c.id]: e.target.value })}>
                    <option value="">Choose a teacher</option>
                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} · {t.subjects.join(", ")}</option>)}
                  </select>
                  <label htmlFor={`note-${c.id}`} className="sr-only">Note to the teacher</label>
                  <input id={`note-${c.id}`} className="field" placeholder="A note to the teacher (optional)" value={note[c.id] ?? ""} onChange={(e) => setNote({ ...note, [c.id]: e.target.value })} />
                  <LiquidButton type="submit" size="sm" disabled={!pick[c.id]}><Send size={15} aria-hidden /> Send to the teacher</LiquidButton>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </Glass>
  );
}
