"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { stopById } from "@/data/careers";
import { layoutTree, onRoute, opensFor, type MapItem } from "@/lib/careerLayout";
import type { Branch } from "@/lib/careers";
import type { CareerRoute } from "@/lib/types";
import { LIQUID } from "../ui/motion";

const NODE_H = 60;
const ROW = 72;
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
  /** The chosen route: stop ids from the tree's first column. */
  path: string[];
  /** Scroll sideways to the chosen stop. Off at first, so the tree opens at its start. */
  follow: boolean;
  /** A stop was tapped. Its route is the stops from the tree's first column to it. */
  onSelect: (id: string, route: string[]) => void }

/**
 * The career tree as a plain left-to-right tree: every stop in its own row, joined by straight lines that never cross.
 * Branches stay folded until opened, except along the chosen route.
 */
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

  const roots = tree.columns.find((c) => c.length > 0) ?? [];
  const [opened, setOpened] = useState<Set<string>>(() => new Set(roots.length === 1 ? roots : []));
  const [closed, setClosed] = useState<Set<string>>(() => new Set());
  const routeKeys = opensFor(path);
  const open = useMemo(() => new Set([...opened, ...opensFor(path)].filter((k) => !closed.has(k))), [opened, closed, path]);
  const layout = useMemo(() => layoutTree(tree, open), [tree, open]);
  const toggle = (key: string, on: boolean) => {
    setOpened((s) => { const n = new Set(s); if (on) n.add(key); else n.delete(key); return n; });
    setClosed((s) => { const n = new Set(s); if (on) n.delete(key); else n.add(key); return n; });
  };

  const count = layout.columns.length;
  const narrow = room > 0 && room < 640;
  const gap = narrow ? 34 : 56;
  const nodeW = Math.max(narrow ? 136 : 140, Math.min(220, (room - (count - 1) * gap) / count));
  const width = Math.max(room, count * nodeW + (count - 1) * gap);
  const step = nodeW + gap;
  const height = layout.rows * ROW;
  const at = new Map(layout.items.map((i) => [i.key, { x: i.column * step, y: HEAD + i.row * ROW + (ROW - NODE_H) / 2 }]));

  // Keeps the chosen stop in sight on narrow screens, without moving the page.
  const chosen = layout.items.find((i) => !i.careers && i.key === path.join("/"));
  const x = chosen ? at.get(chosen.key)!.x : undefined;
  useEffect(() => {
    if (follow && room > 0 && x !== undefined) box.current?.scrollTo({ left: x - (room - nodeW) / 2 });
  }, [follow, room, x, nodeW]);

  const routeOf = (item: MapItem) => item.key.replace(/\/careers$/, "").split("/");
  const byKey = new Map(layout.items.map((i) => [i.key, i]));
  const lines = layout.lines.map((l) => ({ ...l, mine: onRoute(byKey.get(l.to)!, path) })).sort((a, b) => Number(a.mine) - Number(b.mine));
  return (
    <div className="glass rounded-[28px] p-4 sm:p-5">
      <div ref={box} role="group" aria-label="Career tree" className="no-scrollbar -mx-3 overflow-x-auto overscroll-x-contain scroll-smooth px-3 pt-1 pb-1">
        {room > 0 && (
          <div className="relative" style={{ width, height: HEAD + height + 4 }}>
            {layout.columns.map((level, column) => (
              <p key={level} className="absolute top-0 text-[13px] font-bold text-soft" style={{ left: column * step, width: nodeW }}>{COLUMNS[level]}</p>
            ))}
            <svg aria-hidden width={width} height={HEAD + height} className="absolute inset-0">
              {lines.map((l) => {
                const a = at.get(l.from)!;
                const b = at.get(l.to)!;
                const [x1, y1, x2, y2] = [a.x + nodeW, a.y + NODE_H / 2, b.x, b.y + NODE_H / 2];
                const mid = x1 + gap / 2;
                const r = Math.min(10, Math.abs(y2 - y1) / 2);
                const down = y2 > y1 ? 1 : -1;
                // Out of the stop, along a straight trunk, and into the next one, with rounded corners.
                const d = Math.abs(y2 - y1) < 1 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${mid - r}Q${mid} ${y1} ${mid} ${y1 + down * r}V${y2 - down * r}Q${mid} ${y2} ${mid + r} ${y2}H${x2}`;
                const look = ROUTE_STYLE[l.how];
                return (
                  <motion.path key={`${l.from}>${l.to}`} d={d} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={l.mine ? undefined : look.dash}
                    initial={{ opacity: 0 }} animate={{ opacity: l.mine ? 1 : 0.7, stroke: l.mine ? PATH_COLOR : look.color, strokeWidth: l.mine ? 4 : 2 }}
                    transition={{ duration: 0.25 }} />
                );
              })}
            </svg>
            <ol>
              {layout.items.map((item) => {
                const p = at.get(item.key)!;
                const style = { left: p.x, top: p.y, width: nodeW, height: NODE_H };
                const route = routeOf(item);
                if (item.careers) {
                  const pick = (c: string) => onSelect(c, [...route, c]);
                  const isActive = (c: string) => path.join("/") === [...route, c].join("/");
                  if (item.careers.length === 1) return <Stop key={item.key} id={item.careers[0]!} style={style} active={isActive(item.careers[0]!)} mine={onRoute(item, path)} onClick={() => pick(item.careers![0]!)} />;
                  return (
                    <li key={item.key} className={`glass-inset absolute flex flex-col justify-center gap-1 rounded-[20px] px-2 py-1.5 ${onRoute(item, path) ? "ring-2 ring-[#e07b1f]" : ""}`} style={style}>
                      {item.careers.map((c) => (
                        <button key={c} type="button" aria-pressed={isActive(c)} onClick={() => pick(c)}
                          className={`truncate rounded-full px-2.5 text-left text-xs leading-5 font-bold ${isActive(c) ? "liquid-leaf text-white" : "bg-white/85 hover:text-leaf"}`}>{stopById(c).title}</button>
                      ))}
                    </li>
                  );
                }
                return (
                  <Stop key={item.key} id={item.id} style={style} here={item.id === hereId} active={item.key === path.join("/") && item.id === selectedId} mine={onRoute(item, path)}
                    onClick={() => onSelect(item.id, route)}
                    extra={item.folded ? (
                      <button type="button" onClick={() => toggle(item.key, true)} className="liquid-clear absolute top-1/2 flex min-h-9 -translate-y-1/2 items-center gap-1 rounded-full px-3 text-xs font-bold whitespace-nowrap text-leaf" style={{ left: nodeW + 8 }}>
                        Show {item.folded} next <ChevronRight size={13} aria-hidden /></button>
                    ) : open.has(item.key) && !(roots.length === 1 && roots.includes(item.key)) && !routeKeys.includes(item.key) ? (
                      <button type="button" aria-label={`Fold ${stopById(item.id).title}`} onClick={() => toggle(item.key, false)} className="absolute top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-soft shadow-sm" style={{ left: nodeW + 4 }}>
                        <ChevronLeft size={14} aria-hidden /></button>
                    ) : null} />
                );
              })}
            </ol>
          </div>
        )}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-soft">
        <li className="flex items-center gap-2"><svg aria-hidden width="28" height="6"><path d="M2 3h24" stroke={PATH_COLOR} strokeWidth="4" strokeLinecap="round" /></svg>Your route</li>
        {Object.entries(ROUTE_STYLE).filter(([how]) => tree.routes.some((r) => r.how === how)).map(([how, s]) => <li key={how} className="flex items-center gap-2"><svg aria-hidden width="28" height="6"><path d="M2 3h24" stroke={s.color} strokeWidth="3" strokeLinecap="round" strokeDasharray={s.dash} /></svg>{s.label}</li>)}
      </ul>
    </div>
  );
}

interface StopProps { id: string; style: CSSProperties; active: boolean; mine: boolean; here?: boolean; onClick: () => void; extra?: ReactNode }

function Stop({ id, style, active, mine, here, onClick, extra }: StopProps) {
  const stop = stopById(id);
  return (
    <li className="absolute" style={style}>
      <motion.button type="button" aria-pressed={active} onClick={onClick}
        initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.03 }} whileTap={{ scaleX: 1.05, scaleY: 0.95 }}
        transition={{ ...LIQUID, stiffness: 260, damping: 20, opacity: { duration: 0.2 } }}
        className={`relative flex size-full flex-col items-start justify-center rounded-[20px] px-3 text-left ${active ? "liquid-leaf" : "liquid-clear bg-white!"} ${mine && !active ? "ring-2 ring-[#e07b1f]" : ""}`}>
        {here && <span className="absolute -top-3 right-2 flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white"><MapPin size={11} aria-hidden />You are here</span>}
        <span className="line-clamp-2 text-sm leading-tight font-extrabold">{stop.title}</span>
        <span className={`mt-0.5 line-clamp-1 text-xs leading-tight ${active ? "text-white/90" : "text-soft"}`}>{stop.note}</span>
      </motion.button>
      {extra}
    </li>
  );
}
