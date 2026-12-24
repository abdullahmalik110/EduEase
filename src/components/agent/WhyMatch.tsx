import { Check, X } from "lucide-react";
import type { RuleResult } from "@/lib/types";

export function WhyMatch({ results }: { results: RuleResult[] }) {
  return (
    <ul className="grid gap-2">
      {results.map((r) => (
        <li key={r.field} className="flex items-start gap-2.5 text-[15px]">
          <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${r.pass ? "bg-leaf text-white" : "bg-rose-tint text-rose-ink"}`}>{r.pass ? <Check size={12} strokeWidth={4} aria-label="Met" /> : <X size={12} strokeWidth={4} aria-label="Not met" />}</span>
          <span><strong>{r.label}: {r.actual}</strong> <span className="text-soft">(needs {r.needed})</span></span>
        </li>
      ))}
    </ul>
  );
}
