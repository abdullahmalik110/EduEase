"use client";

import type { ReactNode } from "react";
import { POINT_RULES } from "@/data/rewards";
import { formatNumber } from "@/lib/format";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import type { PointRuleId } from "@/lib/types";
import { Glass, Stagger } from "../ui/Glass";

const GROUPS = { Class: "In class", Tests: "Tests of 20 marks or more", Quizzes: "Supervised quizzes", Year: "School results and certificates" } as const;

/** The one table of what earns points. An officer passes an input as the amount, everyone else just reads it. */
export function PointsTable({ amount, board }: { amount?: (id: PointRuleId, label: string) => ReactNode; board?: ReactNode }) {
  const t = useT();
  const { state } = useApp();
  const rules = Object.entries(POINT_RULES) as [PointRuleId, (typeof POINT_RULES)[PointRuleId]][];
  return (
    <Stagger className="grid items-start gap-5 md:grid-cols-2">
      <Glass className="md:col-span-2">
        <h2 className="text-xl font-bold">{t("Board exams, classes 9 to 12")}</h2>
        <p className="text-soft">These count the most. An officer adds the points once the board confirms the result.</p>
        {board ?? (
          <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {state.boardBands.map((b, i) => (
              <div key={i} className="flex flex-col-reverse justify-end rounded-3xl bg-mint/70 p-4">
                <dt className="text-[15px] font-semibold">{state.boardBands[i + 1] ? `${b.from}% to ${state.boardBands[i + 1]!.from - 1}%` : `${b.from}% or more`}</dt>
                <dd className="text-2xl font-extrabold text-leaf-deep tabular-nums">+{formatNumber(b.points)}</dd>
              </div>
            ))}
          </dl>
        )}
      </Glass>
      {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((group) => (
        <Glass key={group}>
          <table className="w-full text-left">
            <caption className="mb-2 text-left text-xl font-bold">{GROUPS[group]}</caption>
            <thead className="sr-only"><tr><th>What you do</th><th>Points</th></tr></thead>
            <tbody>
              {rules.filter(([, r]) => r.group === group).map(([id, r]) => (
                <tr key={id} className="border-b border-[#dbe5f0]/80 last:border-0">
                  <td className="py-3 pr-4"><span className="block text-[15px] font-semibold">{r.label}</span><span className="block text-sm text-soft">{r.how}</span></td>
                  <td className="text-right">{amount ? amount(id, r.label) : <span className="text-lg font-extrabold whitespace-nowrap text-leaf tabular-nums">+{formatNumber(state.pointRules[id])}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Glass>
      ))}
    </Stagger>
  );
}
