"use client";

import { motion } from "framer-motion";
import { BadgeCheck, CircleAlert, FlaskConical, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ISSUER_PUBLIC_KEY, verifyRecord } from "@/lib/crypto";
import { formatDate, formatNationalId } from "@/lib/format";
import { useApp } from "@/lib/store";
import { isLive } from "@/lib/summary";
import type { RecordKind } from "@/lib/types";
import { idPrefix } from "../shell/TopBar";
import { Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID, rise } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Sheet } from "../ui/Sheet";

const GROUPS: { title: string; kinds: RecordKind[] }[] = [
  { title: "Results and attendance", kinds: ["exam", "attendance"] },
  { title: "Quizzes", kinds: ["quiz"] },
  { title: "Certificates", kinds: ["certificate"] },
];

export function CvSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { signed, student, myCases } = useApp();
  const [tampered, setTampered] = useState(false);
  const target = signed.find((r) => r.kind === "exam")?.id;
  // Only the preview copy is changed, so the student's real record stays intact.
  const records = useMemo(
    () => signed.map((r) => (tampered && r.id === target ? { ...r, percent: 98, result: "539 of 550" } : r)).map((r) => ({ ...r, valid: verifyRecord(r) })),
    [signed, tampered, target],
  );
  const bad = records.some((r) => !r.valid);
  const attached = myCases.filter(isLive);
  const close = () => { setTampered(false); onClose(); };

  return (
    <Sheet open={open} onClose={close} title="Verified CV"
      footer={<LiquidButton tone="clear" className="w-full" onClick={() => setTampered(!tampered)}>{tampered ? <><Undo2 size={18} aria-hidden /> Put the real mark back</> : <><FlaskConical size={18} aria-hidden /> Test it: change a mark to 98%</>}</LiquidButton>}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-2xl font-extrabold">{student.name}</p><p className="font-mono text-sm text-soft">{idPrefix(student)}-{formatNationalId(student.nationalId)}</p></div>
        <motion.div key={String(bad)} role="status" initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={LIQUID}>
          {bad ? <Pill tone="rose"><CircleAlert size={15} aria-hidden /> Changed record found</Pill> : <Pill tone="leaf"><BadgeCheck size={15} aria-hidden /> All signatures valid</Pill>}
        </motion.div>
      </div>
      <Stagger>
        {GROUPS.map((g) => {
          const rows = records.filter((r) => g.kinds.includes(r.kind));
          return (
            <motion.section variants={rise} key={g.title} className="mt-6">
              <h3 className="text-base font-bold">{g.title}</h3>
              {rows.length === 0 && <p className="mt-1 text-sm text-soft">None yet. Finish a quiz in Pathways and it is signed and added here.</p>}
              <ul className="mt-2 grid gap-2.5">
                {rows.map((r) => (
                  <motion.li key={r.id} animate={r.valid ? { x: 0 } : { x: [0, -7, 7, -4, 4, 0] }} transition={{ duration: 0.4 }} className={`rounded-3xl p-4 ${r.valid ? "glass-inset" : "bg-rose-tint"}`}>
                    <div className="flex items-start gap-3">
                      {r.valid ? <BadgeCheck className="mt-0.5 shrink-0 text-leaf" size={20} aria-label="Signature valid" /> : <CircleAlert className="mt-0.5 shrink-0 text-rose-ink" size={20} aria-label="Signature does not match" />}
                      <div className="min-w-0 flex-1"><p className="text-[15px] font-bold">{r.title}</p><p className="text-sm text-soft">{r.issuer}, {formatDate(r.issuedAt)}</p></div>
                      <p className="text-right text-[15px] font-bold">{r.kind === "exam" ? `${r.percent}%` : r.result}{r.kind === "exam" && <span className="block text-sm font-normal text-soft">{r.result}</span>}</p>
                    </div>
                    <p className={`mt-2 truncate font-mono text-xs ${r.valid ? "text-soft" : "text-rose-ink"}`}>{r.valid ? `Ed25519 ${r.signature}` : "Signature does not match this content. Applications would reject it."}</p>
                  </motion.li>
                ))}
              </ul>
            </motion.section>
          );
        })}
        <motion.section variants={rise} className="mt-6">
          <h3 className="text-base font-bold">Attached to</h3>
          {attached.length ? <ul className="mt-2 flex flex-wrap gap-2">{attached.map((c) => <li key={c.id}><Pill tone="sky">{c.programmeTitle}</Pill></li>)}</ul>
            : <p className="mt-1 text-sm text-soft">No applications yet. When you apply, these records go with the form and you type nothing.</p>}
        </motion.section>
        <motion.p variants={rise} className="mt-6 text-[13px] break-all text-soft">Demo issuer key <span className="font-mono">{ISSUER_PUBLIC_KEY}</span></motion.p>
      </Stagger>
    </Sheet>
  );
}
