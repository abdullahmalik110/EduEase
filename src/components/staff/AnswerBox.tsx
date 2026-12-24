"use client";

import { useId, useState } from "react";
import { useApp } from "@/lib/store";
import type { Complaint } from "@/lib/types";
import { LiquidButton } from "../ui/LiquidButton";

/** Used by the school and by the district officer. One answer goes to every student who reported the issue. */
export function AnswerBox({ reports }: { reports: Complaint[] }) {
  const { dispatch } = useApp();
  const [text, setText] = useState("");
  const id = useId();
  const ids = reports.map((c) => c.id);
  const name = ids.length > 1 ? `${ids[0]} and ${ids.length - 1} more` : ids[0];
  return (
    <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "complaint-answer", ids, text, now: Date.now() }); }}>
      <label htmlFor={id} className="text-sm font-bold">{ids.length > 1 ? `Answer for all ${ids.length} reports` : "Answer for the student"}</label>
      <textarea id={id} rows={2} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="What was done, and when" className="field resize-none" />
      <div className="flex flex-wrap gap-3">
        <LiquidButton type="submit" size="sm" disabled={!text.trim()} aria-label={`Send answer to ${name}`}>Send answer</LiquidButton>
        {reports.some((c) => c.status === "sent") && <LiquidButton size="sm" tone="clear" aria-label={`Start work on ${name}`} onClick={() => dispatch({ type: "complaint-start", ids, now: Date.now() })}>Start work</LiquidButton>}
      </div>
    </form>
  );
}
