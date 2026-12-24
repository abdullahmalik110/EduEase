"use client";

import { Gift } from "lucide-react";
import { REWARDS } from "@/data/mockData";
import { formatNumber } from "@/lib/format";
import { useApp } from "@/lib/store";
import { Bar } from "../ui/Bar";
import { CountUp } from "../ui/CountUp";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";
import { ProgressRing } from "../ui/ProgressRing";

export function MeritCard({ className = "" }: { className?: string }) {
  const { state, balance, student, dispatch } = useApp();
  const redeemed = state.redeemed[student.id];
  const next = REWARDS.find((r) => r.cost > balance && !redeemed.includes(r.id));
  return (
    <Glass className={className}>
      <h2 className="text-xl font-bold">Merit Points</h2>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <ProgressRing value={next ? balance / next.cost : 1} label={next ? `${balance} of ${next.cost} points towards ${next.title}` : `${balance} points`}>
          <p className="text-4xl font-extrabold tracking-tight"><CountUp value={balance} /></p>
          <p className="text-sm text-soft">{next ? `of ${formatNumber(next.cost)}` : "points"}</p>
        </ProgressRing>
        <p className="max-w-44 flex-1 basis-36 text-soft">
          {next ? <><strong className="text-ink">{formatNumber(next.cost - balance)} points</strong> to your next reward, the {next.title.toLowerCase()}.</> : "Every reward is within reach."}
        </p>
      </div>
      <ul className="mt-6 grid gap-4">
        {REWARDS.map((r) => {
          const done = redeemed.includes(r.id);
          return (
            <li key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2">
              <div><p className="text-[15px] font-bold">{r.title}</p><p className="text-sm text-soft">{r.detail}</p></div>
              {done ? <Pill tone="leaf">Reserved</Pill>
                : balance >= r.cost ? <LiquidButton size="sm" aria-label={`Redeem ${r.title} for ${r.cost} points`} onClick={() => dispatch({ type: "redeem", rewardId: r.id, now: Date.now() })}><Gift size={16} aria-hidden /> Redeem</LiquidButton>
                : <span className="text-sm font-semibold text-soft tabular-nums">{formatNumber(r.cost)} pts</span>}
              {!done && <Bar className="col-span-2" value={balance / r.cost} label={`Progress to ${r.title}`} />}
            </li>
          );
        })}
      </ul>
    </Glass>
  );
}
