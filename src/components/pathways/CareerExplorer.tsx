"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BrainCircuit, Landmark, Stethoscope, Wrench } from "lucide-react";
import { useState } from "react";
import { GOALS } from "@/data/careers";
import { formatNumber } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { CareerNode, GoalId } from "@/lib/types";
import { Bar } from "../ui/Bar";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";
import { CareerTree } from "./CareerTree";

const ICONS: Record<GoalId, typeof Wrench> = { doctor: Stethoscope, ai: BrainCircuit, civil: Landmark, technician: Wrench };

export function CareerExplorer() {
  const { student, earned } = useApp();
  const [goalId, setGoalId] = useState<GoalId>(student.goalId);
  const goal = GOALS.find((g) => g.id === goalId)!;
  const stage = student.classLevel >= 11 ? 1 : 0;
  // Classes 9 and 10 are shared by every goal. College groups are not, so only the student's own route is marked.
  const hereId = stage === 0 || goalId === student.goalId ? goal.levels[stage]?.[0]?.id : undefined;
  const [picked, setPicked] = useState<string>();
  const nodes = goal.levels.flat();
  const selected = nodes.find((n) => n.id === picked) ?? goal.levels[2]![0]!;

  return (
    <>
      <Segmented id="goal-chip" kind="chips" label="Career goal" value={goalId} onChange={(id) => { setGoalId(id); setPicked(undefined); }}
        options={GOALS.map((g) => { const Icon = ICONS[g.id]; return { value: g.id, label: g.title, icon: <Icon size={17} /> }; })} />
      <p className="mt-2 text-lg text-soft">{goal.tagline}</p>
      <div className="mt-4 grid items-start gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8"><CareerTree key={goal.id} goal={goal} selectedId={selected.id} hereId={hereId} earned={earned} onSelect={setPicked} /></div>
        <div className="lg:sticky lg:top-24 lg:col-span-4">
          <AnimatePresence mode="wait"><Details key={selected.id} node={selected} earned={earned} /></AnimatePresence>
        </div>
      </div>
    </>
  );
}

function Details({ node, earned }: { node: CareerNode; earned: number }) {
  const left = node.target - earned;
  return (
    <motion.section aria-live="polite" initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={SETTLE} className="glass rounded-[28px] p-6">
      <div className="flex flex-wrap gap-2"><Pill tone={node.alt ? "iris" : "leaf"}>{node.alt ? "Another route" : "Main route"}</Pill><Pill>{node.duration}</Pill></div>
      <h2 className="mt-3 text-2xl font-extrabold">{node.title}</h2>
      <p className="font-semibold text-soft">{node.note}</p>
      <p className="mt-3 leading-relaxed">{node.about}</p>
      <h3 className="mt-5 text-sm font-bold">Subjects</h3>
      <ul className="mt-2 flex flex-wrap gap-2">{node.subjects.map((s) => <li key={s}><Pill tone="sky">{s}</Pill></li>)}</ul>
      <h3 className="mt-5 text-sm font-bold">To get in</h3>
      <p className="mt-1 text-[15px]">{node.entry}</p>
      <h3 className="mt-5 flex justify-between text-sm font-bold">Merit Points target <span className="tabular-nums">{formatNumber(node.target)}</span></h3>
      <Bar className="mt-2" value={earned / node.target} label="Progress to the point target" />
      <p className="mt-2 text-sm text-soft">{left > 0 ? `${formatNumber(left)} points to go. Quizzes, grades and attendance all count.` : "You have reached this target."}</p>
    </motion.section>
  );
}
