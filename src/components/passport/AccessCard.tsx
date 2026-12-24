"use client";

import { Eye } from "lucide-react";
import { formatAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass } from "../ui/Glass";

/** Shown only once an officer has opened this student's record. */
export function AccessCard({ className = "" }: { className?: string }) {
  const { state, student } = useApp();
  const now = useNow();
  return (
    <Glass className={className}>
      <h2 className="flex items-center gap-2 text-xl font-bold"><Eye size={20} className="text-leaf" aria-hidden /> Who looked at your record</h2>
      <ul className="mt-1">{state.access.filter((a) => a.personId === student.id).map((a) => <li key={a.id} className="border-b border-[#dbe5f0]/80 py-3 last:border-0 last:pb-0"><strong>{a.actor}</strong>: {a.reason}<span className="block text-sm text-soft">{formatAgo(a.at, now)}</span></li>)}</ul>
    </Glass>
  );
}
