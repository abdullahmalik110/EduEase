"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Briefcase, BrainCircuit, Cog, ExternalLink, GraduationCap, MapPin, Scale, Search, Shuffle, Stethoscope, Wrench } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { FIELDS, SECOND_STARTS, STOPS, stopById, SWITCHES } from "@/data/careers";
import { fieldOfStop, routeThrough, treeForField, treeFromStop } from "@/lib/careers";
import { useApp } from "@/lib/store";
import type { FieldId } from "@/lib/types";
import { Glass, Stagger } from "../ui/Glass";
import { SETTLE } from "../ui/motion";
import { Segmented } from "../ui/Segmented";
import { Sheet } from "../ui/Sheet";
import { CareerTree, PATH_COLOR } from "./CareerTree";
import { StopDetails } from "./StopDetails";

const ICONS: Record<FieldId, typeof Wrench> = { health: Stethoscope, computing: BrainCircuit, engineering: Cog, business: Briefcase, law: Scale, teaching: GraduationCap, trades: Wrench };
const STARTS = STOPS.filter((s) => s.level < 2);
/** What a student can search for: degrees and careers. */
const FINDABLE = STOPS.filter((s) => s.level >= 2);

export function CareerExplorer() {
  const { student, earned } = useApp();
  const [mode, setMode] = useState<"field" | "from">("field");
  const [fieldId, setFieldId] = useState<FieldId>(student.goalId);
  const [fromId, setFromId] = useState(student.stopId);
  const [picked, setPicked] = useState<string>();
  /** The route of the stop that was tapped in the tree, so the same branch stays lit. */
  const [chosen, setChosen] = useState<string[]>();
  const [sheet, setSheet] = useState(false);
  const [switches, setSwitches] = useState(false);
  const [query, setQuery] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const field = FIELDS.find((f) => f.id === fieldId)!;
  const tree = useMemo(() => (mode === "field" ? treeForField(fieldId, switches) : treeFromStop(fromId, switches)), [mode, fieldId, fromId, switches]);
  const inTree = (id?: string) => !!id && tree.columns.some((c) => c.includes(id));
  const selectedId = inTree(picked) ? picked! : mode === "field" ? field.ends.find(inTree) ?? field.ends[0]! : fromId;
  const path = useMemo(() => {
    const roots = tree.columns.find((c) => c.length > 0) ?? [];
    const joined = (route: string[]) => roots.includes(route[0]!) && route.slice(1).every((to, i) => tree.routes.some((r) => r.from === route[i] && r.to === to));
    // Carries a route on from its last stop to a career.
    const onward = (route: string[]) => { const last = route.at(-1)!; const all = routeThrough(tree, last); return [...route, ...all.slice(all.indexOf(last) + 1)]; };
    if (picked && inTree(picked) && chosen?.at(-1) === picked && joined(chosen)) return onward(chosen);
    if (picked && inTree(picked)) return routeThrough(tree, picked, student.stopId);
    // Nothing tapped yet: the route to the student's goal, if this tree has it.
    const goal = FIELDS.find((f) => f.id === student.goalId)!.ends.find(inTree);
    const target = mode === "field" ? selectedId : goal ?? fromId;
    return inTree(target) ? routeThrough(tree, target, student.stopId) : [];
  }, [tree, picked, chosen, selectedId, mode, fromId, student.stopId, student.goalId]);
  const found = query.trim().length > 1 ? FINDABLE.filter((s) => `${s.title} ${s.note}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6) : [];
  const jump = (id: string) => {
    setMode("field"); setFieldId(fieldOfStop(id)); setQuery("");
    // A stop reached only by a change of field needs those routes on.
    if (!treeForField(fieldOfStop(id), false).columns.some((c) => c.includes(id))) setSwitches(true);
    show(id);
  };

  const show = (id: string, route?: string[]) => {
    setPicked(id);
    setChosen(route);
    // Wide screens show the details beside the tree. Small ones open them on top.
    if (!window.matchMedia("(min-width: 1024px)").matches) setSheet(true);
  };
  const startFrom = (from: string, to: string) => {
    setMode("from");
    setSwitches(true);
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
      <div className="mt-3 flex flex-wrap items-start gap-3">
        <div className="relative min-w-60 flex-1 sm:max-w-sm">
          <label htmlFor="career-search" className="sr-only">Find a degree or career</label>
          <Search size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-soft" aria-hidden />
          <input id="career-search" className="field w-full pl-11!" placeholder="Find a degree or career, such as doctor" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
          {found.length > 0 && (
            <ul className="glass absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-3xl p-1.5">
              {found.map((s) => <li key={s.id}><button type="button" onClick={() => jump(s.id)} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl px-3 text-left hover:bg-white/60"><span className="font-semibold">{s.title}</span><span className="text-sm text-soft">{s.level === 3 ? "Career" : "Degree"}</span></button></li>)}
            </ul>
          )}
        </div>
        <button type="button" role="switch" aria-checked={switches} onClick={() => { setSwitches(!switches); }} className="liquid-clear flex min-h-11 items-center gap-2.5 rounded-full px-4 text-sm font-semibold">
          <span className={`flex h-6 w-10 items-center rounded-full p-0.5 transition-colors ${switches ? "liquid-leaf justify-end" : "justify-start bg-[#c6d3e2]"}`}><motion.span layout className="size-5 rounded-full bg-white shadow" /></span>
          <Shuffle size={16} className="text-iris" aria-hidden /> Show change-of-field routes
        </button>
      </div>
      {path.length > 1 && (
        <ol aria-label="Your route" className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-2">
          {path.map((id, i) => {
            const s = stopById(id);
            const how = i > 0 ? tree.routes.find((r) => r.from === path[i - 1] && r.to === id)?.how : undefined;
            return (
              <li key={id} className="flex items-center gap-1.5">
                {i > 0 && <ArrowRight size={15} style={{ color: PATH_COLOR }} aria-hidden />}
                <button type="button" onClick={() => show(id, path.slice(0, i + 1))} className={`glass-inset flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${id === selectedId ? "ring-2 ring-[#e07b1f]" : ""}`}>
                  {id === student.stopId && <MapPin size={13} aria-hidden />}{s.title}
                  {how === "test" && <span className="rounded-full bg-sky-tint px-1.5 text-[10px] font-extrabold text-[#1f78c1]">Test</span>}
                  {how === "switch" && <span className="rounded-full bg-lilac px-1.5 text-[10px] font-extrabold text-iris">Extra step</span>}
                  {s.level < 3 && <span className="font-normal text-soft">· {s.duration}</span>}
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <div ref={top} className="mt-4 grid scroll-mt-24 items-start gap-5 lg:grid-cols-12">
        <div className="grid gap-5 lg:col-span-8">
          <CareerTree key={`${mode === "field" ? fieldId : `from-${fromId}`}-${switches}`} tree={tree} selectedId={selectedId} hereId={student.stopId} path={path} follow={inTree(picked)} onSelect={show} />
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
