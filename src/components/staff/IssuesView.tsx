"use client";

import { Inbox, Send } from "lucide-react";
import { useState } from "react";
import { TEACHERS } from "@/data/principal";
import { accountById, COMPLAINT_KINDS } from "@/data/schools";
import { formatAgo } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { replyToPrincipal, routing } from "@/lib/routing";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { FamilyPanel } from "./FamilyPanel";
import { Pill } from "../ui/Pill";

/** Complaints the principal passed to this teacher. The teacher replies to the principal, who answers the student. */
export function IssuesView() {
  const { state } = useApp();
  const school = schoolOf(state);
  const now = useNow();
  const routed = routing.use();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const me = state.account ? TEACHERS[school.id].find((t) => t.name === accountById(state.account!).name) : undefined;
  const mine = state.complaints.filter((c) => me && routed[c.id]?.teacherId === me.id);
  return (
    <>
      <Heading title="Issues for you">Complaints your principal passed to you, and leave requests and messages from parents.</Heading>
      {mine.length === 0 && <p className="glass mt-6 max-w-2xl rounded-[28px] p-6 text-soft"><Inbox size={18} className="mr-2 inline text-leaf" aria-hidden />Nothing for you right now.</p>}
      <Stagger className="mt-6 grid items-start gap-5 xl:grid-cols-2">
        {mine.map((c) => {
          const r = routed[c.id]!;
          return (
            <Glass key={c.id}>
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-lg font-bold">{COMPLAINT_KINDS[c.kind].label}</p><Pill tone={c.urgency === "emergency" || c.urgency === "high" ? "rose" : "plain"}>{c.urgency}</Pill></div>
              <p className="text-sm text-soft">From {c.hideName ? "a student who asked to stay unnamed" : c.authorName} · passed to you {formatAgo(r.at, now)}</p>
              <p className="mt-3 text-[15px]" dir="auto">{c.detail}</p>
              {r.note && <p className="mt-3 rounded-2xl bg-sky-tint/70 p-3 text-[15px]" dir="auto"><strong>Principal:</strong> {r.note}</p>}
              {r.reply ? (
                <p className="mt-3 rounded-2xl bg-mint/70 p-3 text-[15px]" dir="auto"><strong>Your reply:</strong> {r.reply} <span className="text-soft">{r.repliedAt ? formatAgo(r.repliedAt, now) : ""}</span></p>
              ) : (
                <form className="mt-3 grid gap-2" onSubmit={(e) => { e.preventDefault(); if (draft[c.id]?.trim()) replyToPrincipal(c.id, draft[c.id]!); }}>
                  <label htmlFor={`reply-${c.id}`} className="font-semibold">Your reply to the principal</label>
                  <textarea id={`reply-${c.id}`} className="field min-h-24" dir="auto" value={draft[c.id] ?? ""} onChange={(e) => setDraft({ ...draft, [c.id]: e.target.value })} placeholder="What happened, and what you will do" />
                  <LiquidButton type="submit" disabled={!draft[c.id]?.trim()}><Send size={16} aria-hidden /> Send to the principal</LiquidButton>
                </form>
              )}
            </Glass>
          );
        })}
      </Stagger>
      <FamilyPanel />
    </>
  );
}
