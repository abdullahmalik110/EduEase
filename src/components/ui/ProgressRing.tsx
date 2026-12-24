"use client";

import { motion } from "framer-motion";
import { useId, type ReactNode } from "react";

interface Props { value: number; size?: number; stroke?: number; label: string; children?: ReactNode }

export function ProgressRing({ value, size = 184, stroke = 16, label, children }: Props) {
  const id = useId();
  const r = (size - stroke) / 2;
  const share = Math.min(1, Math.max(0, value));
  return (
    <div role="img" aria-label={label} className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-leaf)" /><stop offset="0.6" stopColor="var(--color-leaf-soft)" /><stop offset="1" stopColor="#63b1f0" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#dfe8f3" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: share }} transition={{ type: "spring", stiffness: 60, damping: 16, delay: 0.15 }}
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}
