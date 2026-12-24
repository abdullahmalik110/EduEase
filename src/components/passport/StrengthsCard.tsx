"use client";

import { BadgeCheck, Sparkles } from "lucide-react";
import { useMemo } from "react";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { LEVELS, STRONG, strengthsOf } from "@/lib/strengths";
import { Glass } from "../ui/Glass";

/**
 * What the student is good at, from signed records only. It shows areas, never one score,
 * and it never compares the student with anyone else.
 */
export function StrengthsCard({ className = "" }: { className?: string }) {
  const { student, state } = useApp();
  const t = useT();
  const strengths = useMemo(() => strengthsOf(student, state.marks), [student, state.marks]);
  return (
    <Glass className={className}>
      <h2 className="flex items-center gap-2 text-xl font-bold"><Sparkles size={20} className="text-leaf" aria-hidden /> {t("What you are strong in")}</h2>
      <p className="mt-1 text-soft">{t("Read from your signed results, class tests, quizzes and certificates. Scholarships and jobs match on these, not on points.")}</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {strengths.map((s) => (
          <li key={s.area} className="glass-inset rounded-3xl p-4">
            <p className="flex items-center justify-between gap-2"><span className="font-bold">{t(s.label)}</span><span className={`rounded-full px-3 py-0.5 text-sm font-bold ${s.level >= STRONG ? "bg-mint text-leaf-deep" : "bg-[#eef2f7] text-soft"}`}>{t(LEVELS[s.level] ?? "")}</span></p>
            <div className="mt-2 flex gap-1" role="img" aria-label={`${t(s.label)}: ${t(LEVELS[s.level] ?? "")}`}>
              {[1, 2, 3].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= s.level ? "bg-leaf" : "bg-[#dbe5f0]"}`} />)}
            </div>
            {s.proof.length > 0
              ? <ul className="mt-2.5 grid gap-1">{s.proof.slice(0, 3).map((p) => <li key={p} className="flex items-start gap-1.5 text-sm text-soft"><BadgeCheck size={15} className="mt-0.5 shrink-0 text-leaf" aria-hidden />{p}</li>)}</ul>
              : <p className="mt-2.5 text-sm text-soft">{t("No record shows this yet. A quiz or certificate can add it.")}</p>}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-soft">{t("Employers see only areas that are Strong or above. Your teacher can correct a record that is wrong.")}</p>
    </Glass>
  );
}
