"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { GLIDE, LIQUID } from "./motion";

interface Option<T extends string> { value: T; label: string; icon?: ReactNode; count?: number }

interface Props<T extends string> {
  /** Unique on the page. The active bubble slides between options that share it. */
  id: string;
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  kind?: "tabs" | "chips";
}

/** Tabs share one glass track. Chips stand alone and scroll sideways on small screens. */
export function Segmented<T extends string>({ id, label, options, value, onChange, kind = "tabs" }: Props<T>) {
  const tabs = kind === "tabs";
  return (
    <div className={`no-scrollbar overflow-x-auto ${tabs ? "glass w-fit max-w-full rounded-full p-1.5" : "-mx-4 px-4 pt-2 pb-4"}`}>
      <div role="group" aria-label={label} className={`flex w-max ${tabs ? "gap-1" : "gap-2"}`}>
        {options.map((o) => {
          const active = o.value === value;
          return (
            <motion.button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={(e) => { onChange(o.value); e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }); }}
              whileTap={{ scaleX: 1.06, scaleY: 0.94 }}
              transition={LIQUID}
              className={`relative min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${active ? "text-white" : "text-soft hover:text-ink"} ${tabs ? "" : "glass-inset"}`}
            >
              {active && <motion.span layoutId={id} transition={GLIDE} className="liquid-leaf absolute inset-0 rounded-full" />}
              <span className="relative flex items-center gap-2 whitespace-nowrap">
                {o.icon}{o.label}
                {o.count !== undefined && <span className={`tabular-nums ${active ? "text-white/85" : "text-soft"}`}>{o.count}</span>}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
