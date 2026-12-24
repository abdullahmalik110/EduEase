"use client";

import { useId, useState } from "react";
import { useApp } from "@/lib/store";
import type { Complaint } from "@/lib/types";
import { LiquidButton } from "../ui/LiquidButton";

/** Used by the school and by the district officer, so both answer in the same way. */
export function AnswerBox({ complaint: c }: { complaint: Complaint }) {
  const { dispatch } = useApp();
  const [text, setText] = useState("");
  const id = useId();
  if (c.status !== "sent" && c.status !== "working") return null;
  return (
    <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "complaint-answer", id: c.id, text, now: Date.now() }); }}>
      <label htmlFor={id} className="text-sm font-bold">Answer for the student</label>
      <textarea id={id} rows={2} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="What was done, and when" className="field resize-none" />
      <div className="flex flex-wrap gap-3">
        <LiquidButton type="submit" size="sm" disabled={!text.trim()} aria-label={`Send answer to ${c.id}`}>Send answer</LiquidButton>
        {c.status === "sent" && <LiquidButton size="sm" tone="clear" aria-label={`Start work on ${c.id}`} onClick={() => dispatch({ type: "complaint-start", id: c.id, now: Date.now() })}>Start work</LiquidButton>}
      </div>
    </form>
  );
}
