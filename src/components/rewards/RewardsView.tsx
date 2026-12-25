"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Gift, ListChecks, ReceiptText } from "lucide-react";
import { useState } from "react";
import { formatAgo, formatNumber } from "@/lib/format";
import { needsOfficer } from "@/lib/reducer";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import type { Reward } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { LedgerCard } from "../passport/LedgerCard";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";
import { Sheet } from "../ui/Sheet";
import { PointsTable } from "./PointsTable";
import { RewardCard } from "./RewardCard";
import { RewardRoad } from "./RewardRoad";
import { ORDER_STATUS } from "./status";

const TIERS = [
  { id: "small", title: "Small rewards", note: "Collect them at your school office." },
  { id: "fees", title: "Fees paid for you", note: "The money goes to your school or board, never as cash." },
  { id: "big", title: "Big rewards", note: "Good board results in classes 9 to 12 bring these within reach." },
] as const;

type Tab = "rewards" | "earn" | "mine";

export function RewardsView() {
  const t = useT();
  const { balance, state, student } = useApp();
  const [tab, setTab] = useState<Tab>("rewards");
  const orders = state.orders.filter((o) => o.studentId === student.id);
  return (
    <>
      <Heading title={t("You have {n} points", { n: formatNumber(balance) })}>One point is worth one rupee. Board results earn the most. Points are for rewards only: scholarships and jobs look at your strengths.</Heading>
      <div className="mt-5"><Segmented id="rewards-tab" label="Rewards" value={tab} onChange={setTab} options={[
        { value: "rewards", label: "Rewards", icon: <Gift size={16} /> }, { value: "earn", label: "How to earn", icon: <ListChecks size={16} /> }, { value: "mine", label: "My rewards", icon: <ReceiptText size={16} />, count: orders.length || undefined }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-6">
          {tab === "rewards" ? <Shop onDone={() => setTab("mine")} /> : tab === "earn" ? <PointsTable /> : <Mine />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Shop({ onDone }: { onDone: () => void }) {
  const { state, balance, dispatch } = useApp();
  const [picked, setPicked] = useState<Reward>();
  return (
    <>
      <RewardRoad onPick={setPicked} />
      {TIERS.map((t) => (
        <section key={t.id} className="mb-10 last:mb-0">
          <h2 className="text-2xl font-extrabold">{t.title}</h2>
          <p className="text-soft">{t.note}</p>
          <Stagger className="mt-4"><ul className={`grid gap-5 ${t.id === "big" ? "md:grid-cols-3" : t.id === "fees" ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
            {state.rewards.filter((r) => r.tier === t.id).map((r) => <RewardCard key={r.id} reward={r} onPick={() => setPicked(r)} />)}
          </ul></Stagger>
        </section>
      ))}
      <Sheet open={!!picked} onClose={() => setPicked(undefined)} title={picked ? `Get the ${picked.title.toLowerCase()}?` : ""}>
        {picked && (
          <>
            <p className="text-lg">This uses <strong>{formatNumber(picked.cost)} points</strong>. You will have {formatNumber(balance - picked.cost)} left.</p>
            <p className="mt-2 text-soft">{needsOfficer(picked) ? "An officer decides within 72 hours. Your points are held until then, and come back if the answer is no." : "You get a code to show at your school office."}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LiquidButton data-mood="excited" size="lg" className="flex-auto" onClick={() => { dispatch({ type: "redeem", rewardId: picked.id, now: Date.now() }); setPicked(undefined); onDone(); }}>{needsOfficer(picked) ? "Send my request" : "Use my points"}</LiquidButton>
              <LiquidButton size="lg" tone="clear" className="flex-auto" onClick={() => setPicked(undefined)}>Not now</LiquidButton>
            </div>
          </>
        )}
      </Sheet>
    </>
  );
}

function Mine() {
  const t = useT();
  const { state, student } = useApp();
  const now = useNow();
  const orders = state.orders.filter((o) => o.studentId === student.id);
  return (
    <Stagger className="grid items-start gap-5 lg:grid-cols-2">
      <Glass>
        <h2 className="text-xl font-bold">{t("Rewards you asked for")}</h2>
        {orders.length === 0 && <p className="mt-3 text-soft">None yet. Your first small reward is closer than you think.</p>}
        <ul className="mt-2">
          {orders.map((o) => {
            const last = o.events.at(-1)!;
            return (
              <li key={o.id} className="border-b border-[#dbe5f0]/80 py-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{o.title}</p><Pill tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Pill></div>
                <p className="mt-1 text-[15px]">{last.actor}: {last.text}. <span className="text-soft">{formatAgo(last.at, now)}</span></p>
                {(o.status === "ready" || o.status === "approved") && <p className="mt-3 rounded-2xl bg-mint/70 px-4 py-3">Show this code at school: <strong className="font-mono text-lg">{o.id}</strong></p>}
              </li>
            );
          })}
        </ul>
      </Glass>
      <LedgerCard />
    </Stagger>
  );
}
