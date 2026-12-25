"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Flag, Lock } from "lucide-react";
import { useState } from "react";
import { formatNumber } from "@/lib/format";
import { useT } from "@/lib/language";
import { rewardBlock } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { Reward } from "@/lib/types";
import { SETTLE } from "../ui/motion";
import { REWARD_ART } from "./art";

const TIER: Record<Reward["tier"], string> = { small: "Small reward", fees: "Fee paid for you", big: "Big reward" };

/**
 * Every reward in order of price, as one road: what the student's points already reach, what comes next and how far it is.
 * Closed, it is one small card. Open, it shows the whole road.
 */
export function RewardRoad({ onPick }: { onPick: (r: Reward) => void }) {
  const t = useT();
  const { state, student, balance } = useApp();
  const [open, setOpen] = useState(false);
  const road = state.rewards.filter((r) => r.open).sort((a, b) => a.cost - b.cost);
  const next = road.find((r) => r.cost > balance);
  const reached = road.filter((r) => r.cost <= balance).length;
  const before = [...road].reverse().find((r) => r.cost <= balance)?.cost ?? 0;
  const part = next ? (balance - before) / (next.cost - before) : 1;
  return (
    <section className="glass mb-8 rounded-[28px] p-5 sm:p-6">
      <button type="button" aria-expanded={open} aria-controls="reward-road" onClick={() => setOpen(!open)} className="flex w-full items-center gap-4 text-left">
        <span aria-hidden className="liquid-leaf grid size-12 shrink-0 place-items-center rounded-full text-white"><Flag size={20} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-extrabold">{t("Your rewards road")}</span>
          <span className="block text-[15px] text-soft">
            {next ? t("{n} more points to the {reward}", { n: formatNumber(next.cost - balance), reward: next.title.toLowerCase() }) : t("Your points reach every reward")}
            {" · "}{t("{n} of {all} within reach", { n: reached, all: road.length })}
          </span>
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={SETTLE} className="shrink-0 text-soft"><ChevronDown size={22} aria-hidden /></motion.span>
      </button>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#dfe7f1]" role="progressbar" aria-label={t("Points towards the next reward")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(part * 100)}>
        <motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(4, part * 100)}%` }} transition={SETTLE} className="h-full rounded-full bg-linear-to-r from-leaf to-leaf-soft" />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ol id="reward-road" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SETTLE} className="relative mt-5 overflow-hidden">
            <li aria-hidden className="absolute top-3 bottom-3 left-[19px] w-1 rounded-full bg-[#dfe7f1]" />
            <li className="relative flex items-center gap-4 pb-4">
              <span className="z-10 grid size-10 shrink-0 place-items-center rounded-full bg-ink text-xs font-extrabold text-white">{t("You")}</span>
              <p className="font-bold">{t("You have {n} points", { n: formatNumber(balance) })}</p>
            </li>
            {road.map((r, i) => {
              const got = r.cost <= balance;
              const block = got ? rewardBlock(state, student, r, Date.now()) : undefined;
              const { Icon } = REWARD_ART[r.id]!;
              return (
                <motion.li key={r.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ ...SETTLE, delay: 0.04 * i }} className="relative flex items-start gap-4 pb-4 last:pb-0">
                  <span className={`z-10 grid size-10 shrink-0 place-items-center rounded-full ${got ? "liquid-leaf text-white" : r === next ? "liquid-clear bg-white! text-leaf ring-2 ring-leaf" : "liquid-clear bg-white! text-soft"}`}>
                    {got ? <Check size={18} strokeWidth={3} aria-hidden /> : <Icon size={18} aria-hidden />}
                  </span>
                  <div className="glass-inset min-w-0 flex-1 rounded-3xl p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-bold">{r.title}</p>
                      <p className="text-sm font-extrabold tabular-nums">{formatNumber(r.cost)} {t("pts")}</p>
                    </div>
                    <p className="text-sm text-soft">{t(TIER[r.tier])}{r === next ? ` · ${t("Next: {n} points to go", { n: formatNumber(r.cost - balance) })}` : got ? "" : ` · ${t("{n} points to go", { n: formatNumber(r.cost - balance) })}`}</p>
                    {got && (block
                      ? <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-soft"><Lock size={14} aria-hidden />{block}</p>
                      : <button type="button" onClick={() => onPick(r)} className="liquid-clear mt-2 min-h-10 rounded-full px-4 text-sm font-semibold text-leaf">{t("Get this")}</button>)}
                  </div>
                </motion.li>
              );
            })}
          </motion.ol>
        )}
      </AnimatePresence>
    </section>
  );
}
