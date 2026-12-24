"use client";

import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import type { CareerGoal } from "@/lib/types";
import { LIQUID } from "../ui/motion";

const GAP = 10;
const HEIGHT = 118;
const ROW = 176;
const LEVELS = ["Classes 9 and 10", "College", "Degree or training", "Career"];

interface Props { goal: CareerGoal; selectedId: string; hereId?: string; earned: number; onSelect: (id: string) => void }

/** Every node on any route that passes through the selected one. */
function routeThrough(goal: CareerGoal, id: string) {
  const walk = (start: string, from: 0 | 1) => {
    const found = new Set([start]);
    for (const at of found) for (const link of goal.links) if (link[from] === at) found.add(link[from === 0 ? 1 : 0]);
    return found;
  };
  return new Set([...walk(id, 0), ...walk(id, 1)]);
}

export function CareerTree({ goal, selectedId, hereId, earned, onSelect }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const placed = useMemo(() => {
    const map = new Map<string, { x: number; y: number; w: number; level: number }>();
    goal.levels.forEach((row, level) => {
      const w = Math.min(206, (width - GAP * (row.length - 1)) / row.length);
      const slot = width / row.length;
      row.forEach((n, i) => map.set(n.id, { x: slot * (i + 0.5), y: level * ROW + 28, w, level }));
    });
    return map;
  }, [goal, width]);
  const route = useMemo(() => routeThrough(goal, selectedId), [goal, selectedId]);

  return (
    <div className="glass rounded-[28px] p-3 pb-5 sm:p-6">
      <div ref={box} className="relative" style={{ height: ROW * (goal.levels.length - 1) + HEIGHT + 28 }}>
        {width > 0 && (
          <>
            <svg aria-hidden width={width} height="100%" className="absolute inset-0">
              {goal.links.map(([from, to]) => {
                const a = placed.get(from)!;
                const b = placed.get(to)!;
                const y1 = a.y + HEIGHT;
                const mid = (y1 + b.y) / 2;
                const lit = route.has(from) && route.has(to);
                return (
                  <motion.path key={`${from}-${to}`} d={`M${a.x} ${y1}C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`} fill="none" strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1, stroke: lit ? "#0b7a5b" : "#c3d1e1", strokeWidth: lit ? 3.5 : 2 }}
                    transition={{ pathLength: { duration: 0.5, delay: 0.25 + a.level * 0.28, ease: "easeOut" }, opacity: { duration: 0.05, delay: 0.25 + a.level * 0.28 }, default: { duration: 0.25 } }} />
                );
              })}
            </svg>
            <ol>
              {goal.levels.map((row, level) => (
                <li key={LEVELS[level]}>
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + level * 0.28 }} className="absolute left-0 rounded-full bg-white/75 px-2 text-[13px] font-semibold text-soft" style={{ top: level * ROW }}>{LEVELS[level]}</motion.p>
                  {row.map((n, i) => {
                    const p = placed.get(n.id)!;
                    const active = n.id === selectedId;
                    const reached = earned >= n.target;
                    return (
                      <motion.button key={n.id} type="button" aria-pressed={active} onClick={() => onSelect(n.id)}
                        initial={{ opacity: 0, y: -46, scale: 0.6 }} animate={{ opacity: route.has(n.id) ? 1 : 0.62, y: 0, scale: 1 }}
                        whileHover={{ scale: 1.04 }} whileTap={{ scaleX: 1.06, scaleY: 0.94 }}
                        transition={{ ...LIQUID, stiffness: 260, damping: 19, delay: 0, y: { type: "spring", stiffness: 220, damping: 18, delay: 0.1 + level * 0.28 + i * 0.06 }, opacity: { duration: 0.25, delay: active ? 0 : 0.05 } }}
                        style={{ left: p.x - p.w / 2, top: p.y, width: p.w, height: HEIGHT }}
                        className={`absolute flex flex-col items-center justify-center rounded-[22px] px-1.5 text-center ${active ? "liquid-leaf" : n.alt ? "border-2 border-dashed border-[#b9aeea] bg-white/85" : "liquid-clear"}`}>
                        {n.id === hereId && <span className="absolute -top-3 flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white"><MapPin size={11} aria-hidden />You are here</span>}
                        <span className="text-[13px] leading-tight font-extrabold sm:text-base">{n.title}</span>
                        <span className={`mt-0.5 text-xs leading-tight sm:text-[13px] ${active ? "text-white/90" : "text-soft"}`}>{n.note}</span>
                        <span className={`mt-1.5 text-xs font-bold tabular-nums ${active ? "text-white" : reached ? "text-leaf" : "text-iris"}`}>{formatNumber(n.target)} pts{reached && <span className="sr-only"> reached</span>}</span>
                      </motion.button>
                    );
                  })}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}
