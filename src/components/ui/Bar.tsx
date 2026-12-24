"use client";

import { motion } from "framer-motion";

export function Bar({ value, label, className = "" }: { value: number; label: string; className?: string }) {
  const share = Math.min(1, Math.max(0, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} className={`h-2.5 overflow-hidden rounded-full bg-[#dfe8f3] ${className}`}>
      <motion.div className="h-full rounded-full bg-linear-to-r from-leaf to-[#3fbf9c]" initial={{ width: 0 }} animate={{ width: `${share * 100}%` }} transition={{ type: "spring", stiffness: 80, damping: 18 }} />
    </div>
  );
}
