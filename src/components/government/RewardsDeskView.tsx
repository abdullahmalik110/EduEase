"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, FileClock, Gift, ListChecks } from "lucide-react";
import { useState } from "react";
import { OFFICER_FROM } from "@/data/rewards";
import { formatNumber, formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { RewardOrder } from "@/lib/types";
import { REWARD_ART } from "../rewards/art";
import { PointsTable } from "../rewards/PointsTable";
import { ORDER_STATUS } from "../rewards/status";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";
import { Timer } from "../ui/Timer";
import { DeclineBox } from "./DeclineBox";
import { NumberField } from "./NumberField";

type Tab = "orders" | "stock" | "points";

export function RewardsDeskView() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState<Tab>("orders");
  const waiting = state.orders.filter((o) => o.status === "review").length;
  return (
    <>
      <Heading title="Points and rewards">Decide the big rewards, set prices and stock, and change what earns points.</Heading>
      <div className="mt-4"><Segmented id="desk-tab" label="Points and rewards" value={tab} onChange={setTab} options={[
        { value: "orders", label: "To decide", icon: <FileClock size={16} />, count: waiting }, { value: "stock", label: "Rewards", icon: <Gift size={16} /> }, { value: "points", label: "Points table", icon: <ListChecks size={16} /> }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-6">
          {tab === "orders" ? <Orders /> : tab === "stock" ? <Stock /> : (
            <>
              <p className="mb-4 max-w-2xl text-soft">A change counts from the next entry. Points already given stay the same. One point always costs the government one rupee.</p>
              <PointsTable board={<Bands />} amount={(id, label) => <NumberField label={`Points for ${label}`} value={state.pointRules[id]} max={1_000_000} onSave={(points) => dispatch({ type: "rule-set", rule: id, points })} />} />
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Bands() {
  const { state, dispatch } = useApp();
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {state.boardBands.map((b, i) => (
        <li key={i} className="glass-inset grid gap-3 rounded-3xl p-4">
          <div><p className="mb-1.5 text-sm font-bold">From marks, %</p><NumberField label={`Band ${i + 1}, from marks`} value={b.from} min={(state.boardBands[i - 1]?.from ?? 0) + 1} max={(state.boardBands[i + 1]?.from ?? 101) - 1} onSave={(from) => dispatch({ type: "band-set", index: i, band: { ...b, from } })} /></div>
          <div><p className="mb-1.5 text-sm font-bold">Points</p><NumberField label={`Band ${i + 1}, points`} value={b.points} max={1_000_000} onSave={(points) => dispatch({ type: "band-set", index: i, band: { ...b, points } })} /></div>
        </li>
      ))}
    </ul>
  );
}

function Orders() {
  const { state } = useApp();
  const waiting = state.orders.filter((o) => o.status === "review").sort((a, b) => a.dueAt - b.dueAt);
  const done = state.orders.filter((o) => o.status !== "review");
  return (
    <>
      {waiting.length === 0 && <p className="glass rounded-[28px] p-6 text-soft">Nothing is waiting for a decision.</p>}
      <ul className="grid items-start gap-5 xl:grid-cols-2"><AnimatePresence mode="popLayout" initial={false}>{waiting.map((o) => <OrderCard key={o.id} order={o} />)}</AnimatePresence></ul>
      {done.length > 0 && (
        <Glass className="mt-6" variants={undefined}>
          <h2 className="text-xl font-bold">Other rewards</h2>
          <ul className="mt-1">{done.map((o) => <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dbe5f0]/80 py-3 last:border-0"><span><strong>{o.title}</strong> <span className="text-soft">{o.maskedName}, {o.classLabel}</span></span><Pill tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Pill></li>)}</ul>
        </Glass>
      )}
    </>
  );
}

function OrderCard({ order: o }: { order: RewardOrder }) {
  const { dispatch } = useApp();
  const { Icon, tint } = REWARD_ART[o.rewardId]!;
  return (
    <motion.li layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60, scale: 0.94, transition: { duration: 0.2 } }} transition={SETTLE} className="glass rounded-[28px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-mono text-sm font-semibold">{o.id}</p><Timer dueAt={o.dueAt} /></div>
      <div className="mt-3 flex items-center gap-4">
        <span className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br ${tint}`}><Icon size={27} aria-hidden /></span>
        <div><h3 className="text-lg font-extrabold">{o.title}</h3><p className="text-[15px] text-soft">{o.maskedName}, {o.classLabel}</p></div>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3">
        {[["Average", `${o.average}%`], ["Points held", formatNumber(o.cost)], ["Cost", formatPkr(o.cost)]].map(([k, v]) => <div key={k}><dt className="text-sm text-soft">{k}</dt><dd className="font-bold tabular-nums">{v}</dd></div>)}
      </dl>
      <div className="mt-4 flex flex-wrap gap-3">
        <LiquidButton className="flex-auto whitespace-nowrap" aria-label={`Approve ${o.id}`} onClick={() => dispatch({ type: "order-approve", id: o.id, now: Date.now() })}><Check size={18} strokeWidth={3} aria-hidden /> Approve</LiquidButton>
        <DeclineBox label={o.id} reasons={["Marks or attendance need a check first", "Already helped this term", "The budget for this month is used"]} onDecline={(reason) => dispatch({ type: "order-decline", id: o.id, reason, now: Date.now() })} />
      </div>
    </motion.li>
  );
}

function Stock() {
  const { state, dispatch } = useApp();
  return (
    <>
    <p className="mb-4 max-w-2xl text-soft">The price in rupees is also the price in points. From PKR {formatNumber(OFFICER_FROM)} up, an officer decides each request.</p>
    <Stagger className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {state.rewards.map((r) => {
        const { Icon, tint } = REWARD_ART[r.id]!;
        return (
          <Glass key={r.id} className="flex flex-col">
            <div className="flex items-center gap-4"><span className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br ${tint}`}><Icon size={23} aria-hidden /></span><div><h2 className="text-lg font-extrabold">{r.title}</h2><p className="text-sm text-soft">{r.detail}</p></div></div>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div><p className="mb-1.5 text-sm font-bold">Price in rupees</p><NumberField label={`Price of ${r.title} in rupees`} value={r.cost} min={1} max={999_999} onSave={(cost) => dispatch({ type: "reward-set", id: r.id, change: { cost } })} /></div>
              <div><p className="mb-1.5 text-sm font-bold">Left in stock</p><NumberField label={`Stock of ${r.title}`} value={r.stock} max={99_999} onSave={(stock) => dispatch({ type: "reward-set", id: r.id, change: { stock } })} /></div>
            </div>
            <LiquidButton size="sm" tone="clear" className="mt-5 w-full" aria-label={`${r.open ? "Pause" : "Offer again"}: ${r.title}`} onClick={() => dispatch({ type: "reward-set", id: r.id, change: { open: !r.open } })}>{r.open ? "Pause this reward" : "Offer it again"}</LiquidButton>
          </Glass>
        );
      })}
    </Stagger>
    </>
  );
}
