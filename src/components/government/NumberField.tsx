"use client";

import { useEffect, useState } from "react";

interface Props { label: string; value: number; min?: number; max: number; onSave: (value: number) => void }

/** Saves when the officer leaves the box or presses Enter. Anything out of range goes back to the old number. */
export function NumberField({ label, value, min = 0, max, onSave }: Props) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  function save() {
    const next = Number(text);
    if (text.trim() && Number.isInteger(next) && next >= min && next <= max) { if (next !== value) onSave(next); }
    else setText(String(value));
  }
  return <input aria-label={label} inputMode="numeric" value={text} onChange={(e) => setText(e.target.value)} onBlur={save} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} className="field max-w-32 text-right font-bold tabular-nums" />;
}
