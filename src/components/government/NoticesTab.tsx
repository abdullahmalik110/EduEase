"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { accountById, SCHOOLS } from "@/data/schools";
import { districtNotices, sendDistrictNotice } from "@/lib/districtNotices";
import { formatAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";

/** The officer sends one notice to every principal and sees who has read it. */
export function NoticesTab() {
  const { state } = useApp();
  const now = useNow();
  const all = districtNotices.use();
  const me = state.account ? accountById(state.account).name : "District office";
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const schools = Object.values(SCHOOLS);
  return (
    <Stagger className="grid items-start gap-5 lg:grid-cols-2">
      <Glass>
        <h2 className="text-xl font-bold">Send a notice to every principal</h2>
        <form className="mt-3 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (title.trim().length < 3 || body.trim().length < 5) return; sendDistrictNotice(title, body, me); setTitle(""); setBody(""); }}>
          <label htmlFor="dn-title" className="font-semibold">Title</label>
          <input id="dn-title" className="field" dir="auto" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example, Exam dates for class 9" />
          <label htmlFor="dn-body" className="font-semibold">Notice</label>
          <textarea id="dn-body" className="field min-h-28" dir="auto" value={body} onChange={(e) => setBody(e.target.value)} />
          <LiquidButton type="submit" disabled={title.trim().length < 3 || body.trim().length < 5}><Send size={16} aria-hidden /> Send to {schools.length} schools</LiquidButton>
        </form>
      </Glass>
      <div className="grid gap-4">
        {all.map((n) => {
          const read = schools.filter((s) => n.readBy[s.id]).length;
          return (
            <Glass key={n.id}>
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-lg font-bold" dir="auto">{n.title}</p><Pill tone={read === schools.length ? "plain" : "rose"}>Read by {read} of {schools.length}</Pill></div>
              <p className="text-sm text-soft">{n.by} · {formatAgo(n.at, now)}</p>
              <p className="mt-2 text-[15px]" dir="auto">{n.body}</p>
              <ul className="mt-3 grid gap-1 text-sm">
                {schools.map((s) => { const r = n.readBy[s.id]; return <li key={s.id} className={r ? "" : "font-semibold text-rose-ink"}>{s.name}: {r ? `read by ${r.name}, ${formatAgo(r.at, now)}` : "not read yet"}</li>; })}
              </ul>
            </Glass>
          );
        })}
      </div>
    </Stagger>
  );
}
