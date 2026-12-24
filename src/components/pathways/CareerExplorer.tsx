"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, BrainCircuit, Cog, ExternalLink, GraduationCap, Scale, Shuffle, Stethoscope, Wrench } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { FIELDS, SECOND_STARTS, STOPS, stopById, SWITCHES } from "@/data/careers";
import { treeForField, treeFromStop } from "@/lib/careers";
import { useApp } from "@/lib/store";
import type { FieldId } from "@/lib/types";
import { Glass, Stagger } from "../ui/Glass";
import { SETTLE } from "../ui/motion";
import { Segmented } from "../ui/Segmented";
import { Sheet } from "../ui/Sheet";
import { CareerTree } from "./CareerTree";
import { StopDetails } from "./StopDetails";

const ICONS: Record<FieldId, typeof Wrench> = { health: Stethoscope, computing: BrainCircuit, engineering: Cog, business: Briefcase, law: Scale, teaching: GraduationCap, trades: Wrench };
const STARTS = STOPS.filter((s) => s.level < 2);

export function CareerExplorer() {
  const { student, earned } = useApp();
  const [mode, setMode] = useState<"field" | "from">("field");
  const [fieldId, setFieldId] = useState<FieldId>(student.goalId);
  const [fromId, setFromId] = useState(student.stopId);
  const [picked, setPicked] = useState<string>();
  const [sheet, setSheet] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const field = FIELDS.find((f) => f.id === fieldId)!;
  const tree = useMemo(() => (mode === "field" ? treeForField(fieldId) : treeFromStop(fromId)), [mode, fieldId, fromId]);
  const inTree = (id?: string) => !!id && tree.columns.some((c) => c.includes(id));
  const selectedId = inTree(picked) ? picked! : mode === "field" ? field.ends[0]! : fromId;

  const show = (id: string) => {
    setPicked(id);
    // Wide screens show the details beside the tree. Small ones open them on top.
    if (!window.matchMedia("(min-width: 1024px)").matches) setSheet(true);
  };
  const startFrom = (from: string, to: string) => {
    setMode("from");
    setFromId(from);
    show(to);
    top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const follow = (id: string) => {
    if (inTree(id)) show(id);
    else startFrom(selectedId, id);
  };

  return (
    <>
      <Segmented id="career-mode" label="How to explore" value={mode} onChange={(m) => { setMode(m); setPicked(undefined); }} options={[{ value: "field", label: "By career" }, { value: "from", label: "From where I am" }]} />
      {mode === "field" ? (
        <Segmented id="field-chip" kind="chips" label="Career field" value={fieldId} onChange={(id) => { setFieldId(id); setPicked(undefined); }}
          options={FIELDS.map((f) => { const Icon = ICONS[f.id]; return { value: f.id, label: f.title, icon: <Icon size={17} /> }; })} />
      ) : (
        <Segmented id="from-chip" kind="chips" label="Starting point" value={fromId} onChange={(id) => { setFromId(id); setPicked(undefined); }}
          options={STARTS.map((s) => ({ value: s.id, label: s.level === 0 ? `${s.title.replace(" Science", "")}, ${s.note.replace("with ", "").replace(" group", "")}` : s.title }))} />
      )}
      <p className="text-lg text-soft">{mode === "field" ? field.tagline : `Everything still open after ${stopById(fromId).title}.`}</p>
      <div ref={top} className="mt-4 grid scroll-mt-24 items-start gap-5 lg:grid-cols-12">
        <div className="grid gap-5 lg:col-span-8">
          <CareerTree key={mode === "field" ? fieldId : `from-${fromId}`} tree={tree} selectedId={selectedId} hereId={student.stopId} follow={inTree(picked)} onSelect={show} />
          <Glass initial="hidden" animate="show">
            <h2 className="flex items-center gap-2 text-xl font-bold"><Shuffle size={20} className="text-iris" aria-hidden /> Can I change field?</h2>
            <ul className="mt-3 flex flex-wrap gap-2.5">{SWITCHES.map((s) => <li key={s.label}><button type="button" onClick={() => startFrom(s.from, s.to)} className="liquid-clear min-h-11 rounded-full px-4 text-left text-sm font-semibold">{s.label}</button></li>)}</ul>
          </Glass>
          <Stagger className="grid gap-4 sm:grid-cols-3">
            {SECOND_STARTS.map((s) => (
              <Glass key={s.title} className="p-5!"><h3 className="font-bold">{s.title}</h3><p className="mt-1.5 text-[15px]">{s.text}</p><a href={s.source.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-start gap-1.5 text-sm font-semibold text-leaf hover:underline"><ExternalLink size={14} className="mt-0.5 shrink-0" aria-hidden />{s.source.label}</a></Glass>
            ))}
          </Stagger>
        </div>
        <div className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <AnimatePresence mode="wait">
            <motion.section key={selectedId} aria-live="polite" initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={SETTLE} className="glass max-h-[calc(100dvh-13rem)] overflow-y-auto rounded-[28px] p-6">
              <StopDetails id={selectedId} earned={earned} onOpen={follow} />
            </motion.section>
          </AnimatePresence>
        </div>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="About this step"><StopDetails key={selectedId} id={selectedId} earned={earned} onOpen={follow} /></Sheet>
    </>
  );
}
