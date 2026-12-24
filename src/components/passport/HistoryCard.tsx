"use client";

import { ArrowRightLeft, BadgeCheck, CircleDashed, GraduationCap, Lock } from "lucide-react";
import { useMemo, useState } from "react";
import { checkLine, historyOf } from "@/lib/history";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { Glass } from "../ui/Glass";

/** Every class the student has studied, where, and the result. Each line is signed by the school that wrote it. */
export function HistoryCard({ className = "" }: { className?: string }) {
  const t = useT();
  const { student, state } = useApp();
  const lines = useMemo(() => historyOf(student.id, state.transfers), [student.id, state.transfers]);
  const valid = useMemo(() => lines.filter(checkLine).length, [lines]);
  const [all, setAll] = useState(false);
  const shown = all ? [...lines].reverse() : [...lines].reverse().slice(0, 5);
  return (
    <Glass className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold">{t("Where you have studied")}</h2>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-leaf"><BadgeCheck size={16} aria-hidden />{valid === lines.length ? t("Every line signed by its school") : `${lines.length - valid} ${t("lines fail the check")}`}</span>
      </div>
      <p className="text-[15px] text-soft">{t("Newest first. A school adds each year, and both schools sign a move.")}</p>
      <ol className="mt-3">
        {shown.map((l) => {
          const Icon = l.kind === "gap" ? CircleDashed : l.kind === "year" ? GraduationCap : ArrowRightLeft;
          const tint = l.kind === "gap" ? "bg-[#e8eef6] text-soft" : l.kind === "year" ? "bg-mint text-leaf-deep" : "bg-sky-tint text-[#0d4f86]";
          const title = l.kind === "transfer-out" ? `${t("Left")} ${l.school}` : l.kind === "transfer-in" ? `${t("Joined")} ${l.school}` : l.kind === "gap" ? t("No record for this year") : `${t(l.classLabel)}, ${l.school}`;
          return (
            <li key={l.id} className="flex gap-3 border-b border-[#dbe5f0]/80 py-3 last:border-0">
              <span className={`grid size-9 shrink-0 place-items-center rounded-full ${tint}`}><Icon size={17} aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold" dir="auto">{title}</span>
                <span className="block text-sm text-soft"><span dir="ltr">{l.session}</span> · {l.district}{l.kind !== "gap" && <> · {t(l.result)}</>}</span>
                {l.privateReason && <span className="mt-1 flex items-start gap-1.5 text-sm text-soft"><Lock size={14} className="mt-0.5 shrink-0" aria-hidden /><span>{t("Only you see this:")} {l.privateReason}</span></span>}
              </span>
            </li>
          );
        })}
      </ol>
      {lines.length > 5 && <button type="button" className="mt-2 text-sm font-semibold text-leaf" aria-expanded={all} onClick={() => setAll(!all)}>{all ? t("Show less") : `${t("Show all")} ${lines.length}`}</button>}
      <p className="glass-inset mt-4 rounded-2xl p-3 text-sm text-soft">{t("Employers see only your latest class and school. The whole history is for you, your guardian and your school.")}</p>
    </Glass>
  );
}
