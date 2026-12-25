"use client";

import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { stopById } from "@/data/careers";
import { throughStop, type Branch } from "@/lib/careers";
import type { CareerRoute } from "@/lib/types";
import { LIQUID } from "../ui/motion";

const NODE_W = 142;
const NODE_H = 76;
const GAP_X = 42;
const GAP_Y = 16;
const HEAD = 40;
const COLUMNS = ["Classes 9 and 10", "After matric", "Degree or training", "Career"];

export const ROUTE_STYLE: Record<CareerRoute["how"], { label: string; color: string; dash?: string }> = {
  direct: { label: "Straight on", color: "#0b7a5b" },
  test: { label: "After a test", color: "#1f78c1" },
  switch: { label: "Change of field, with an extra step", color: "#6a5bd0", dash: "7 6" },
};

/** The one route the student is looking at, drawn over the others. */
export const PATH_COLOR = "#e07b1f";

interface Props { tree: Branch; selectedId: string; hereId?: string;
  /** Stops of the chosen route, in order. */
  path: string[];
  /** Scroll sideways to the chosen stop. Off at first, so the tree opens at its start. */
  follow: boolean;
  onSelect: (id: string) => void }

export function CareerTree({ tree, selectedId, hereId, path, follow, onSelect }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => entry && setRoom(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Columns with nothing in them are left out, for example when the tree starts after matric.
  const levels = [0, 1, 2, 3].filter((l) => tree.columns[l]!.length > 0);
  const width = Math.max(room, levels.length * NODE_W + (levels.length - 1) * GAP_X);
  const nodeW = Math.min(196, NODE_W + Math.max(0, (width - levels.length * NODE_W - (levels.length - 1) * GAP_X) / (levels.length * 1.8)));
  const tallest = Math.max(...tree.columns.map((c) => c.length));
  const height = tallest * NODE_H + (tallest - 1) * GAP_Y;
  const step = levels.length > 1 ? (width - nodeW) / (levels.length - 1) : 0;

  const placed = new Map<string, { x: number; y: number; column: number }>();
  levels.forEach((level, column) => {
    const ids = tree.columns[level]!;
    const slot = height / ids.length;
    ids.forEach((id, i) => placed.set(id, { x: column * step, y: HEAD + slot * (i + 0.5) - NODE_H / 2, column }));
  });
  const lit = useMemo(() => throughStop(tree, selectedId), [tree, selectedId]);

  // Keeps the chosen stop in sight on narrow screens, without moving the page.
  const x = placed.get(selectedId)?.x;
  useEffect(() => {
    if (follow && room > 0 && x !== undefined) box.current?.scrollTo({ left: x - (room - nodeW) / 2 });
  }, [follow, room, x, nodeW]);

  const onPath = new Set(path.slice(1).map((to, i) => `${path[i]}>${to}`));
  const routes = tree.routes.map((r) => ({ ...r, on: lit.has(r.from) && lit.has(r.to), mine: onPath.has(`${r.from}>${r.to}`) }))
    .sort((a, b) => Number(a.on) + 2 * Number(a.mine) - Number(b.on) - 2 * Number(b.mine));
  // A small tag on any stop that a test leads into, on this tree.
  const tested = new Set(tree.routes.filter((r) => r.how === "test").map((r) => r.to));
  return (
    <div className="glass rounded-[28px] p-4 sm:p-5">
      <div ref={box} role="group" aria-label="Career tree" className="no-scrollbar -mx-3 overflow-x-auto overscroll-x-contain scroll-smooth px-3 pb-1">
        {room > 0 && (
          <div className="relative" style={{ width, height: HEAD + height + 6 }}>
            <svg aria-hidden width={width} height="100%" className="absolute inset-0">
              {routes.map((r) => {
                const a = placed.get(r.from)!;
                const b = placed.get(r.to)!;
                const [x1, y1, x2, y2] = [a.x + nodeW - 4, a.y + NODE_H / 2, b.x + 4, b.y + NODE_H / 2];
                const bend = Math.min(60, (x2 - x1) / 2);
                const look = ROUTE_STYLE[r.how];
                return (
                  <motion.path key={`${r.from}-${r.to}`} d={`M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`} fill="none" strokeLinecap="round" strokeDasharray={look.dash}
                    initial={{ opacity: 0 }} animate={{ opacity: r.mine ? 1 : r.on ? 0.8 : 0.4, stroke: r.mine ? PATH_COLOR : r.on ? look.color : "#c3d1e1", strokeWidth: r.mine ? 4 : r.on ? 2.5 : 1.5 }}
                    transition={{ duration: 0.25, opacity: { duration: 0.3, delay: 0.15 + a.column * 0.12 } }} />
                );
              })}
            </svg>
            <ol>
              {levels.map((level, column) => (
                <li key={level}>
                  <p className="absolute top-0 text-center text-[13px] font-bold text-soft" style={{ left: column * step, width: nodeW }}>{COLUMNS[level]}</p>
                  {tree.columns[level]!.map((id, i) => {
                    const stop = stopById(id);
                    const p = placed.get(id)!;
                    const active = id === selectedId;
                    const mine = path.includes(id);
                    return (
                      <motion.button key={id} type="button" aria-pressed={active} onClick={() => onSelect(id)}
                        initial={{ opacity: 0, x: -36, scale: 0.8 }} animate={{ opacity: lit.has(id) ? 1 : 0.6, x: 0, scale: 1 }}
                        whileHover={{ scale: 1.04 }} whileTap={{ scaleX: 1.06, scaleY: 0.94 }}
                        transition={{ ...LIQUID, stiffness: 260, damping: 20, x: { type: "spring", stiffness: 220, damping: 20, delay: column * 0.12 + i * 0.025 }, opacity: { duration: 0.25 } }}
                        style={{ left: p.x, top: p.y, width: nodeW, height: NODE_H }}
                        className={`absolute flex flex-col items-center justify-center rounded-[20px] px-2 text-center ${active ? "liquid-leaf" : "liquid-clear bg-white!"} ${mine && !active ? "ring-2 ring-[#e07b1f]" : ""}`}>
                        {tested.has(id) && <span className={`absolute top-1.5 right-2 rounded-full px-1.5 text-[10px] leading-4 font-extrabold ${active ? "bg-white/25 text-white" : "bg-sky-tint text-[#1f78c1]"}`}>Test</span>}
                        {id === hereId && <span className="absolute -top-3 flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white"><MapPin size={11} aria-hidden />You are here</span>}
                        <span className="text-sm leading-tight font-extrabold">{stop.title}</span>
                        <span className={`mt-0.5 text-xs leading-tight ${active ? "text-white/90" : "text-soft"}`}>{stop.note}</span>
                      </motion.button>
                    );
                  })}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-soft">
        <li className="flex items-center gap-2"><svg aria-hidden width="28" height="6"><path d="M2 3h24" stroke={PATH_COLOR} strokeWidth="4" strokeLinecap="round" /></svg>Your route</li>
        {Object.values(ROUTE_STYLE).filter((s) => tree.routes.some((r) => ROUTE_STYLE[r.how] === s)).map((s) => <li key={s.label} className="flex items-center gap-2"><svg aria-hidden width="28" height="6"><path d="M2 3h24" stroke={s.color} strokeWidth="3" strokeLinecap="round" strokeDasharray={s.dash} /></svg>{s.label}</li>)}
      </ul>
    </div>
  );
}
