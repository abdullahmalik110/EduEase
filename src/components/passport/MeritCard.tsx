"use client";

import { Gift } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { REWARD_ART } from "../rewards/art";
import { CountUp } from "../ui/CountUp";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { ProgressRing } from "../ui/ProgressRing";

export function MeritCard({ className = "" }: { className?: string }) {
  const t = useT();
  const { state, balance, dispatch } = useApp();
  const open = state.rewards.filter((r) => r.open).sort((a, b) => a.cost - b.cost);
  const next = open.find((r) => r.cost > balance);
  const goals = open.filter((r) => ["bag", "fee", "laptop"].includes(r.id));
  return (
    <Glass className={`flex flex-col ${className}`}>
      <h2 className="text-xl font-bold">{t("Merit Points")}</h2>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <ProgressRing value={next ? balance / next.cost : 1} label={next ? `${balance} of ${next.cost} points towards ${next.title}` : `${balance} points`}>
          <p className="text-4xl font-extrabold tracking-tight"><CountUp value={balance} /></p>
          <p className="text-sm text-soft">{next ? `of ${formatNumber(next.cost)}` : "points"}</p>
        </ProgressRing>
        <p className="max-w-44 flex-1 basis-36 text-soft">
          {next ? <><strong className="text-ink">{formatNumber(next.cost - balance)} points</strong> to your next reward, the {next.title.toLowerCase()}.</> : "Every reward is within reach."}
        </p>
      </div>
      <ul className="mt-6 grid gap-3">
        {goals.map((r) => {
          const { Icon, tint } = REWARD_ART[r.id]!;
          return (
            <li key={r.id} className="flex items-center gap-3.5">
              <span className={`grid size-11 shrink-0 place-items-center rounded-2xl bg-linear-to-br ${tint}`}><Icon size={21} aria-hidden /></span>
              <span className="min-w-0 flex-1 font-semibold">{r.title}</span>
              <span className="text-sm font-semibold text-soft tabular-nums">{formatNumber(r.cost)} pts</span>
            </li>
          );
        })}
      </ul>
      <LiquidButton className="mt-6 w-full" onClick={() => dispatch({ type: "view", view: "rewards" })}><Gift size={18} aria-hidden /> See all rewards</LiquidButton>
    </Glass>
  );
}
