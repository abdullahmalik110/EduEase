"use client";

import { UserRoundCheck } from "lucide-react";
import { SECTIONS, TEACHERS } from "@/data/principal";
import { accountById } from "@/data/schools";
import { useAssignments } from "@/lib/assignments";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { Glass } from "../ui/Glass";
import { Pill } from "../ui/Pill";

/** On a teacher's overview: the sections and subjects the principal gave them. */
export function MyClasses() {
  const { state } = useApp();
  const school = schoolOf(state);
  const assigned = useAssignments(school.id);
  if (!state.account) return null;
  const me = TEACHERS[school.id].find((t) => t.name === accountById(state.account!).name);
  if (!me) return null;
  const mine = Object.entries(assigned).filter(([, t]) => t === me.id).map(([slot]) => {
    const [sectionId, subject] = slot.split(":");
    return { section: SECTIONS[school.id].find((s) => s.id === sectionId)?.name ?? sectionId!, subject: subject! };
  });
  return (
    <Glass className="mt-5">
      <h2 className="flex items-center gap-2 text-xl font-bold"><UserRoundCheck size={20} className="text-leaf" aria-hidden /> Given to you by the principal</h2>
      {mine.length === 0 ? <p className="mt-2 text-soft">No classes yet. Your principal assigns them.</p> : (
        <ul className="mt-3 flex flex-wrap gap-2">{mine.map((m) => <li key={m.section + m.subject}><Pill tone="leaf">{m.subject} · {m.section}</Pill></li>)}</ul>
      )}
    </Glass>
  );
}
