"use client";

import { motion } from "framer-motion";
import { Check, Gift, UserCheck } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { needsOfficer, rewardBlock } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { Reward } from "@/lib/types";
import { Bar } from "../ui/Bar";
import { LiquidButton } from "../ui/LiquidButton";
import { rise } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { REWARD_ART } from "./art";

const conditions = (r: Reward) => [r.minClass && `class ${r.minClass} or above`, r.minAge && `age ${r.minAge} or above`, r.minAverage && `${r.minAverage}% average`].filter(Boolean).join(", ");

export function RewardCard({ reward: r, onPick }: { reward: Reward; onPick: () => void }) {
  const { state, student, balance } = useApp();
  const { Icon, tint } = REWARD_ART[r.id]!;
  const block = rewardBlock(state, student, r, Date.now());
  const big = r.tier === "big";
  const needs = conditions(r);
  return (
    <motion.li variants={rise} className="glass flex flex-col overflow-hidden rounded-[28px]">
      <div className={`relative grid place-items-center bg-linear-to-br ${tint} ${big ? "h-40" : "h-24"}`}>
        <Icon size={big ? 76 : 44} strokeWidth={1.4} aria-hidden />
        <span className="absolute top-3 right-3 rounded-full bg-white/85 px-3 py-1 text-sm font-extrabold text-ink tabular-nums">{formatNumber(r.cost)} pts</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className={`font-extrabold ${big ? "text-2xl" : "text-lg"}`}>{r.title}</h3>
        <p className="text-[15px] text-soft">{r.detail}</p>
        {r.specs && <ul className="mt-3 grid gap-1.5">{r.specs.map((s) => <li key={s} className="flex items-start gap-2 text-[15px]"><Check size={16} strokeWidth={3} className="mt-1 shrink-0 text-leaf" aria-hidden />{s}</li>)}</ul>}
        {needs && <p className="mt-3 text-sm font-semibold">Needs {needs}</p>}
        {needsOfficer(r) && <p className="mt-2 flex items-center gap-2 text-sm text-soft"><UserCheck size={16} className="shrink-0" aria-hidden /> An officer says yes or no</p>}
        <div className="mt-auto pt-4">
          <Bar value={balance / r.cost} label={`Your points towards ${r.title}`} />
          <div className="mt-3 flex min-h-11 items-center">
            {block ? <Pill>{block}</Pill> : <LiquidButton data-mood="excited" size="sm" className="w-full" aria-label={`Get ${r.title} for ${r.cost} points`} onClick={onPick}><Gift size={16} aria-hidden /> Get this</LiquidButton>}
          </div>
        </div>
      </div>
    </motion.li>
  );
}
