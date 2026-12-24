"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import { SCHOOLS } from "@/data/schools";
import { maskName } from "@/lib/format";
import { averageMark } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { School } from "@/lib/types";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Sheet } from "../ui/Sheet";
import { StudentRecord } from "./StudentRecord";

export function StudentsView() {
  const { state } = useApp();
  const [open, setOpen] = useState<{ id: string; school: School }>();
  return (
    <>
      <Heading title="Students">Marks, attendance, signed records and support requests. Names stay hidden until you give a reason, and the student sees that you looked.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        {Object.values(SCHOOLS).map((s) => (
          <Glass key={s.id}>
            <h2 className="text-lg font-bold">{s.name}</h2>
            <p className="text-sm text-soft">{s.className}</p>
            <ul className="mt-2">
              {s.roster.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 border-b border-[#dbe5f0]/80 py-2.5 last:border-0">
                  <span><span className="block font-semibold">{maskName(p.name)}</span><span className="text-sm text-soft">Average {averageMark(state.marks, p.id)}%</span></span>
                  <LiquidButton size="sm" tone="clear" aria-label={`Open the record of ${maskName(p.name)}`} onClick={() => setOpen({ id: p.id, school: s })}><Lock size={15} aria-hidden /> Open</LiquidButton>
                </li>
              ))}
            </ul>
          </Glass>
        ))}
      </Stagger>
      <Sheet open={!!open} onClose={() => setOpen(undefined)} title="Student record" side="drawer">{open && <StudentRecord key={open.id} personId={open.id} school={open.school} />}</Sheet>
    </>
  );
}
