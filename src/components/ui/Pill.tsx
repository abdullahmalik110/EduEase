import type { ReactNode } from "react";

const TONES = {
  leaf: "bg-[#d3f3e6] text-[#075f47]",
  sky: "bg-sky-tint text-[#0d4f86]",
  iris: "bg-lilac text-[#473a9e]",
  amber: "bg-amber-tint text-amber-ink",
  rose: "bg-rose-tint text-rose-ink",
  plain: "bg-[#e8eef6] text-soft",
};
export type PillTone = keyof typeof TONES;

export function Pill({ tone = "plain", className = "", children }: { tone?: PillTone; className?: string; children: ReactNode }) {
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-semibold ${TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}
