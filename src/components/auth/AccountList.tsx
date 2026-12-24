"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { ACCOUNTS } from "@/data/schools";
import type { AccountId, Portal } from "@/lib/types";
import { LIQUID, rise } from "../ui/motion";
import { PORTALS } from "./portals";

interface Props { portal?: Portal; current?: AccountId; onPick: (id: AccountId) => void }

export function AccountList({ portal, current, onPick }: Props) {
  return (
    <ul className="grid gap-3">
      {ACCOUNTS.filter((a) => a.id !== current && (!portal || a.portal === portal)).map((a) => (
        <motion.li key={a.id} variants={rise}>
          <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scaleX: 1.03, scaleY: 0.95 }} transition={LIQUID} onClick={() => onPick(a.id)} className="liquid-clear flex w-full items-center gap-4 rounded-3xl p-3.5 text-left">
            <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-2xl font-extrabold ${PORTALS[a.portal].tint}`}>{a.name.split(" ").map((p) => p[0]).join("")}</span>
            <span className="min-w-0 flex-1"><span className="block font-bold">{a.name}</span><span className="block text-sm text-soft">{a.role}</span></span>
            <ChevronRight className="shrink-0 text-soft" size={20} aria-hidden />
          </motion.button>
        </motion.li>
      ))}
    </ul>
  );
}
