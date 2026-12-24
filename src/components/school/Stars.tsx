"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useId } from "react";
import { LIQUID } from "../ui/motion";

const WORDS = ["Very poor", "Poor", "Okay", "Good", "Very good"];

export function StarInput({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const name = useId();
  return (
    <fieldset className="flex flex-wrap items-center justify-between gap-x-4">
      <legend className="float-left text-[15px] font-semibold">{label}</legend>
      <span className="flex">
        {WORDS.map((word, i) => (
          <motion.label key={word} whileHover={{ scale: 1.12 }} whileTap={{ scaleX: 1.25, scaleY: 0.8 }} transition={LIQUID} className="relative grid size-11 cursor-pointer place-items-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-leaf/60">
            <input type="radio" name={name} className="sr-only" checked={value === i + 1} onChange={() => onChange(i + 1)} aria-label={`${i + 1} of 5, ${word}`} />
            <Star size={26} aria-hidden className={i < value ? "text-[#e59a13]" : "text-[#b6c5d8]"} fill={i < value ? "currentColor" : "none"} />
          </motion.label>
        ))}
      </span>
    </fieldset>
  );
}

export function StarScore({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-bold tabular-nums"><Star size={17} fill="currentColor" className="text-[#e59a13]" aria-hidden /><span className="sr-only">{label} </span>{value.toFixed(1)}</span>
  );
}
