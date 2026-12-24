"use client";

import { Clock } from "lucide-react";
import { HOUR, formatCountdown } from "@/lib/format";
import { useNow } from "@/lib/useNow";
import { Pill } from "./Pill";

/** Time left to a deadline. Turns amber in the last four hours and red once late. */
export function Timer({ dueAt }: { dueAt: number }) {
  const left = dueAt - useNow(1000);
  return (
    <Pill tone={left < 0 ? "rose" : left < 4 * HOUR ? "amber" : "plain"} className="tabular-nums">
      <Clock size={13} aria-hidden />{formatCountdown(left)} {left < 0 ? "late" : "left"}
    </Pill>
  );
}
