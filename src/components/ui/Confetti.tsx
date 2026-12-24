"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

const COLOURS = ["#0b7a5b", "#63b1f0", "#a99bf0", "#f5b84a", "#7bdcb8"];

export function Confetti() {
  const still = useReducedMotion();
  const [bits] = useState(() => Array.from({ length: 34 }, (_, i) => {
    const angle = (i / 34) * Math.PI * 2 + Math.random() * 0.3;
    const reach = 130 + Math.random() * 170;
    return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * 0.8, turn: Math.random() * 540 - 270, wide: 7 + Math.random() * 8, colour: COLOURS[i % COLOURS.length], round: i % 3 === 0 };
  }));
  if (still) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute top-44 left-1/2 z-10">
      {bits.map((b, i) => (
        <motion.span key={i} className="absolute" style={{ width: b.wide, height: b.round ? b.wide : b.wide * 1.7, borderRadius: b.round ? 99 : 3, background: b.colour }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 190], rotate: b.turn, scale: [0, 1, 0.8], opacity: [1, 1, 0] }}
          transition={{ duration: 1.9, delay: 0.15, ease: [0.16, 0.8, 0.4, 1], times: [0, 0.4, 1] }} />
      ))}
    </div>
  );
}
