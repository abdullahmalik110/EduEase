"use client";

import { useId, useState } from "react";
import { LiquidButton } from "../ui/LiquidButton";

interface Props { label: string; reasons: string[]; onDecline: (reason: string) => void }

/** A refusal always needs a reason, because the student reads it. */
export function DeclineBox({ label, reasons, onDecline }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(reasons[0]!);
  const id = useId();
  if (!open) return <LiquidButton tone="clear" className="flex-auto whitespace-nowrap" aria-label={`Decline ${label}`} onClick={() => setOpen(true)}>Decline</LiquidButton>;
  return (
    <div className="glass-inset grid w-full gap-3 rounded-3xl p-4">
      <label htmlFor={id} className="text-sm font-bold">Reason the student will read</label>
      <select id={id} autoFocus className="field" value={reason} onChange={(e) => setReason(e.target.value)}>{reasons.map((r) => <option key={r}>{r}</option>)}</select>
      <div className="flex flex-wrap gap-3">
        <LiquidButton size="sm" aria-label={`Send the refusal for ${label}`} onClick={() => onDecline(reason)}>Send refusal</LiquidButton>
        <LiquidButton size="sm" tone="clear" onClick={() => setOpen(false)}>Keep it open</LiquidButton>
      </div>
    </div>
  );
}
