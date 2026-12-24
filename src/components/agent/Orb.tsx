"use client";

import { AnimatePresence, motion, useAnimationControls, useReducedMotion, useSpring, useTransform, type TargetAndTransition } from "framer-motion";
import { Heart, Sparkles, Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { gaze, useFeeling, watchPointer, type Mood } from "@/lib/companion";

const LOOK = { stiffness: 170, damping: 19, mass: 0.6 };

/** How the whole body moves for each mood, in parts of its size. */
const BODY: Partial<Record<Mood, (size: number) => TargetAndTransition>> = {
  happy: (s) => ({ y: [0, -s * 0.2, 0, -s * 0.06, 0], scaleX: [1, 0.95, 1.08, 0.99, 1], scaleY: [1, 1.07, 0.92, 1.01, 1], rotate: 0, transition: { duration: 0.75 } }),
  excited: (s) => ({ y: [0, -s * 0.34, 0, -s * 0.2, 0], rotate: [0, -12, 10, -6, 0], scaleX: [1, 0.92, 1.12, 0.97, 1], scaleY: [1, 1.1, 0.88, 1.04, 1], transition: { duration: 1.1 } }),
  curious: () => ({ rotate: [0, 13, 13, 0], y: 0, scaleX: 1, scaleY: 1, transition: { duration: 1.2, times: [0, 0.2, 0.75, 1] } }),
  caring: () => ({ rotate: [0, -7, -7, 0], scaleX: [1, 1.05, 1.05, 1], scaleY: [1, 1.05, 1.05, 1], y: 0, transition: { duration: 2, times: [0, 0.25, 0.75, 1] } }),
};

const EMOTE: Partial<Record<Mood, { Icon: typeof Star; tint: string }>> = {
  happy: { Icon: Star, tint: "text-[#e59a16]" }, excited: { Icon: Sparkles, tint: "text-[#e59a16]" }, caring: { Icon: Heart, tint: "text-[#dd5566]" },
};

/** The companion's face: a glass bead with slow colour inside. It looks where the person points and reacts to what they press. */
export function Orb({ size = 64, busy = false }: { size?: number; busy?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  const { mood, count } = useFeeling();
  const body = useAnimationControls();
  const x = useSpring(0, LOOK);
  const y = useSpring(0, LOOK);
  const faceX = useTransform(x, (v) => v * size * 0.17);
  const faceY = useTransform(y, (v) => v * size * 0.14);
  const lean = useTransform(x, (v) => v * 7);
  const shineX = useTransform(x, (v) => v * size * -0.05);

  useEffect(() => {
    // With reduced motion the face still reacts, but it does not move about.
    return watchPointer((at) => {
      if (still) return;
      const box = root.current?.getBoundingClientRect();
      const to = at && box ? gaze({ x: box.left + box.width / 2, y: box.top + box.height / 2 }, at) : { x: 0, y: 0 };
      x.set(to.x);
      y.set(to.y);
    });
  }, [still, x, y]);

  const seen = useRef(count);
  useEffect(() => {
    if (seen.current === count) return;
    seen.current = count;
    const move = BODY[mood];
    if (move && !still) void body.start(move(size));
  }, [count, mood, still, size, body]);

  const emote = EMOTE[mood];
  return (
    <motion.span ref={root} aria-hidden data-feeling={mood} className="relative block shrink-0" style={{ width: size, height: size }}
      animate={{ y: [0, -size * 0.05, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}>
      <motion.span className="absolute inset-0 block" animate={body}>
        <motion.span className="absolute inset-0 block" style={{ rotate: lean }}>
          <span className="absolute inset-0 overflow-hidden rounded-full shadow-[0_14px_28px_-10px_rgb(11_122_91/0.55)]">
            <span className={`orb-swirl absolute -inset-1/4 ${busy || mood === "excited" ? "orb-swirl-fast" : ""}`} style={{ background: "conic-gradient(from 40deg, #7fe0bd, #6fb8f4, #b3a6f5, #8fe3d0, #4fc39d, #7fe0bd)", filter: `blur(${size * 0.09}px)` }} />
            <span className="absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 ${size * 0.04}px ${size * 0.06}px rgb(255 255 255 / 0.85), inset 0 -${size * 0.09}px ${size * 0.16}px rgb(10 90 80 / 0.35)` }} />
            <motion.span className="absolute top-[7%] left-[18%] h-[26%] w-[46%] -rotate-12 rounded-full bg-white/70" style={{ x: shineX, filter: `blur(${size * 0.035}px)` }} />
          </span>
          <motion.span className="absolute inset-0 block" style={{ x: faceX, y: faceY }}><Face mood={mood} /></motion.span>
        </motion.span>
      </motion.span>
      <AnimatePresence>
        {emote && !still && (
          <motion.span key={count} className={`absolute top-0 right-0 ${emote.tint}`} initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }} animate={{ opacity: 1, scale: 1, x: size * 0.1, y: -size * 0.26, rotate: 14 }} exit={{ opacity: 0, y: -size * 0.5, transition: { duration: 0.3 } }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
            <emote.Icon size={Math.max(16, size * 0.27)} fill="currentColor" strokeWidth={1.5} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 5, strokeLinecap: "round" } as const;

/** Drawn on a 100 by 100 square, with the eyes at 37 and 63. */
function Face({ mood }: { mood: Mood }) {
  const smiling = mood === "happy" || mood === "excited";
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-ink">
      {mood === "happy" && <path d="M30 52q7-12 14 0M56 52q7-12 14 0" {...line} />}
      {mood === "hush" && <path d="M30 48q7 8 14 0M56 48q7 8 14 0" {...line} />}
      {mood === "notice" && <path d="M32 50h10M58 50h10" {...line} />}
      {(mood === "idle" || mood === "excited" || mood === "curious" || mood === "caring") && [37, 63].map((cx) => {
        const wide = mood === "excited" || (mood === "curious" && cx === 63);
        return (
          <g key={cx} className="orb-eye" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            <ellipse cx={cx} cy="50" rx={wide ? 6.5 : 4.8} ry={wide ? 11 : 8.8} fill="currentColor" />
            <circle cx={cx + 1.6} cy={wide ? 45 : 46.5} r={wide ? 2.4 : 1.7} fill="#fff" />
          </g>
        );
      })}
      {smiling && <path d={mood === "excited" ? "M41 65h18q-1 11-9 11t-9-11z" : "M42 65q8 8 16 0"} {...(mood === "excited" ? { fill: "currentColor" } : line)} strokeWidth={4} />}
      {mood === "caring" && <path d="M43 68q7 5 14 0" {...line} strokeWidth={4} />}
      {mood === "curious" && <circle cx="50" cy="69" r="3.4" fill="currentColor" />}
    </svg>
  );
}
