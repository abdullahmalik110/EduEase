"use client";

import { motion } from "framer-motion";
import { BriefcaseBusiness, HeartCrack, HeartPulse, Lock, Phone, Wallet } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PROGRAMMES, REASONS } from "@/data/mockData";
import { ageAt, formatPkr } from "@/lib/format";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { isLive } from "@/lib/summary";
import type { HardshipReason } from "@/lib/types";
import { SupportStatus } from "../passport/SupportStatus";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID } from "../ui/motion";
import { Segmented } from "../ui/Segmented";

const ICONS: Record<HardshipReason, typeof Wallet> = { "guardian-loss": HeartCrack, "child-labour": BriefcaseBusiness, "income-shock": Wallet, illness: HeartPulse };

const VISIBLE: [string, string][] = [
  ["You and your guardian", "Everything"],
  ["Government reviewer", "Your reason, only after opening a seal that is logged"],
  ["Your school", "“Support Tier 1” or “Tier 2”, never the reason"],
  ["Foundations", "A group of five or more students, never you alone"],
];

export function RequestForm() {
  const t = useT();
  const { student, myCases, ask } = useApp();
  const [who, setWho] = useState<"student" | "guardian">("student");
  const [reason, setReason] = useState<HardshipReason>("guardian-loss");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const adult = ageAt(student.dateOfBirth, Date.now()) >= 18;
  const reasons = (Object.keys(REASONS) as HardshipReason[]).filter((r) => !(adult && r === "child-labour"));
  const programme = PROGRAMMES.find((p) => p.id === (reason === "child-labour" ? "return-to-school" : "fee-shield"))!;
  const open = myCases.some((c) => c.kind === "hardship" && isLive(c));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!consent) return;
    void ask({ text: note.trim() || "Support request from the private form", reason, raisedBy: who });
    setNote("");
    setConsent(false);
  }

  return (
    <Stagger className="grid items-start gap-5 lg:grid-cols-12">
      {open ? <SupportStatus className="lg:col-span-7" /> : (
        <Glass className="lg:col-span-7">
          <form onSubmit={submit} className="grid gap-6">
            <div><p className="mb-2 font-bold">Who is asking?</p><Segmented id="who-chip" kind="chips" label="Who is asking" value={who} onChange={setWho} options={[{ value: "student", label: student.name }, { value: "guardian", label: `${student.guardian.name}, ${student.guardian.relation.toLowerCase()}` }]} /></div>
            <fieldset>
              <legend className="mb-2 font-bold">What happened?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {reasons.map((r) => {
                  const Icon = ICONS[r];
                  const on = r === reason;
                  return (
                    <motion.label key={r} whileTap={{ scaleX: 1.03, scaleY: 0.95 }} transition={LIQUID} className="glass-inset relative flex min-h-16 cursor-pointer items-center gap-3 rounded-3xl p-4 has-focus-visible:outline-3 has-focus-visible:outline-leaf/60">
                      <input type="radio" name="reason" className="sr-only" checked={on} onChange={() => setReason(r)} />
                      {on && <motion.span layoutId="reason-bubble" transition={LIQUID} className="absolute inset-0 rounded-3xl bg-mint ring-2 ring-leaf" />}
                      <Icon size={22} className={`relative shrink-0 ${on ? "text-leaf-deep" : "text-soft"}`} aria-hidden /><span className="relative text-[15px] font-semibold">{REASONS[r].label}</span>
                    </motion.label>
                  );
                })}
              </div>
            </fieldset>
            <div>
              <label htmlFor="note" className="mb-2 block font-bold">Anything else? <span className="font-normal text-soft">Optional</span></label>
              <textarea id="note" data-private rows={3} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example, how many months of fees are due" className="field resize-none" />
            </div>
            <div className="rounded-3xl bg-sky-tint/60 p-5">
              <p className="font-bold">You are asking for {formatPkr(programme.tuition + programme.stipend)} a month</p>
              <p className="text-[15px] text-soft">{formatPkr(programme.tuition)} goes to the school for fees. {formatPkr(programme.stipend)} goes to the household.</p>
            </div>
            <label className="flex cursor-pointer items-start gap-3 text-[15px]"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-6 shrink-0 accent-leaf" /><span>{who === "student" ? "I agree, and my guardian knows, that a government reviewer may open my reason to decide on this." : "I agree that a government reviewer may open this reason to decide on the request."}</span></label>
            <LiquidButton type="submit" size="lg" disabled={!consent}><Lock size={17} aria-hidden /> Send privately</LiquidButton>
          </form>
        </Glass>
      )}
      <div className="grid gap-5 lg:col-span-5">
        <Glass>
          <h2 className="text-xl font-bold">{t("Who sees what")}</h2>
          <dl className="mt-3">{VISIBLE.map(([w, what]) => <div key={w} className="border-b border-[#dbe5f0]/80 py-3 last:border-0"><dt className="text-[15px] font-bold">{w}</dt><dd className="text-[15px] text-soft">{what}</dd></div>)}</dl>
        </Glass>
        <Glass className="bg-rose-tint/70!">
          <h2 className="flex items-center gap-2 text-lg font-bold text-rose-ink"><Phone size={18} aria-hidden /> In danger now?</h2>
          <p className="mt-1 text-[15px]">Call Rescue on <a className="font-bold underline" href="tel:1122">1122</a>. For child protection in Punjab, call <a className="font-bold underline" href="tel:1121">1121</a>.</p>
        </Glass>
      </div>
    </Stagger>
  );
}
