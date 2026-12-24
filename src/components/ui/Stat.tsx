"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { LIQUID, rise } from "./motion";

interface Props { value: ReactNode; label: string; note?: string; alert?: boolean; onOpen?: () => void }

/** One number on a dashboard. With onOpen it is a button that leads to the detail. */
export function Stat({ value, label, note, alert, onOpen }: Props) {
  const body = (
    <>
      <span className="flex w-full items-start justify-between gap-2">
        <span className="text-2xl leading-none font-extrabold tracking-tight tabular-nums sm:text-4xl">{value}</span>
        {onOpen && <ArrowRight size={18} className="mt-1 shrink-0 text-soft" aria-hidden />}
      </span>
      <span className="mt-2.5 block text-[15px] font-bold">{label}</span>
      {note && <span className={`block text-sm ${alert ? "font-semibold text-rose-ink" : "text-soft"}`}>{note}</span>}
    </>
  );
  const look = "glass flex h-full w-full flex-col rounded-[26px] p-4 text-left sm:p-5";
  return onOpen
    ? <motion.button type="button" variants={rise} whileHover={{ scale: 1.02 }} whileTap={{ scaleX: 1.02, scaleY: 0.96 }} transition={LIQUID} onClick={onOpen} className={look}>{body}</motion.button>
    : <motion.div variants={rise} className={look}>{body}</motion.div>;
}
