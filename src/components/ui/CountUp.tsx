"use client";

import { useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";
import { formatNumber } from "@/lib/format";

/** Rolls to the new number when it changes. Screen readers get only the final value. */
export function CountUp({ value, from }: { value: number; from?: number }) {
  const still = useReducedMotion();
  const spring = useSpring(from ?? value, { stiffness: 90, damping: 20 });
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => { if (still) spring.jump(value); else spring.set(value); }, [spring, value, still]);
  useEffect(() => spring.on("change", (v) => { if (el.current) el.current.textContent = formatNumber(Math.round(v)); }), [spring]);
  return (
    <span className="tabular-nums">
      <span className="sr-only">{formatNumber(value)}</span>
      <span aria-hidden ref={el}>{formatNumber(from ?? value)}</span>
    </span>
  );
}
