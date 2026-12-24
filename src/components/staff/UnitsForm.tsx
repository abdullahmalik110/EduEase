"use client";

import { useState, type FormEvent } from "react";
import { schoolOf, unitOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { CourseSelect } from "./ClassesView";

const DONE = { attended: "Every class", finished: "Finished" } as const;
type Tick = keyof typeof DONE;

export function UnitsForm() {
  const { state } = useApp();
  const [courseId, setCourseId] = useState(schoolOf(state).courses[0]!.id);
  // A new unit starts with fresh ticks.
  return <Glass><CourseSelect id="unit-course" value={courseId} onChange={setCourseId} /><UnitForm key={`${courseId}-${state.units[courseId]?.finished ?? 0}`} courseId={courseId} /></Glass>;
}

function UnitForm({ courseId }: { courseId: string }) {
  const { state, dispatch } = useApp();
  const school = schoolOf(state);
  const course = school.courses.find((c) => c.id === courseId)!;
  const unit = unitOf(state, course);
  const [next, setNext] = useState("");
  const [ticks, setTicks] = useState<Record<Tick, string[]>>({ attended: [], finished: [] });
  if (unit.done >= course.unitsTotal) return <p className="mt-5 text-soft">All {course.unitsTotal} units are finished.</p>;
  const last = unit.done + 1 === course.unitsTotal;
  const toggle = (kind: Tick, id: string) => setTicks({ ...ticks, [kind]: ticks[kind].includes(id) ? ticks[kind].filter((x) => x !== id) : [...ticks[kind], id] });
  function submit(e: FormEvent) {
    e.preventDefault();
    dispatch({ type: "unit-finish", courseId, next, ...ticks, now: Date.now() });
  }
  return (
    <form onSubmit={submit} className="mt-6 grid gap-5">
      <div><h2 className="text-xl font-extrabold">Unit {unit.done + 1} of {course.unitsTotal}: {unit.name}</h2><p className="text-soft">Points for each student: {state.pointRules.unitClasses} for every class attended, {state.pointRules.unitDone} for finishing the unit.</p></div>
      <ul>
        {school.roster.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 border-b border-[#dbe5f0]/80 py-1.5">
            <span className="font-semibold">{p.name}</span>
            <span className="flex gap-5">
              {(Object.keys(DONE) as Tick[]).map((kind) => (
                <label key={kind} className="flex min-h-11 cursor-pointer items-center gap-2 text-[15px]"><input type="checkbox" className="size-5 accent-leaf" aria-label={`${DONE[kind]}: ${p.name}`} checked={ticks[kind].includes(p.id)} onChange={() => toggle(kind, p.id)} />{DONE[kind]}</label>
              ))}
            </span>
          </li>
        ))}
      </ul>
      {!last && <div><label htmlFor="unit-next" className="mb-2 block font-bold">Next unit</label><input id="unit-next" className="field" maxLength={40} value={next} onChange={(e) => setNext(e.target.value)} placeholder="For example, Work and energy" /></div>}
      <LiquidButton type="submit" size="lg" disabled={!last && !next.trim()}>Close this unit and give points</LiquidButton>
    </form>
  );
}
