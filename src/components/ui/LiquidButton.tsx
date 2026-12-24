"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { useState, type PointerEvent, type ReactNode } from "react";
import { LIQUID } from "./motion";

interface Ripple { id: number; x: number; y: number; size: number }

interface Props extends Omit<HTMLMotionProps<"button">, "children"> {
  tone?: "leaf" | "clear";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

const SIZES = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-12 px-5 text-[15px]",
  lg: "min-h-14 px-7 text-base",
};

export function LiquidButton({ tone = "leaf", size = "md", className = "", children, disabled, onPointerDown, ...rest }: Props) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  function press(e: PointerEvent<HTMLButtonElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    setRipples((all) => [...all.slice(-3), { id: e.timeStamp, x: e.clientX - box.left, y: e.clientY - box.top, size: box.width * 2.2 }]);
  }

  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.04, y: -1, filter: "brightness(1.05) saturate(1.08)" }}
      whileTap={disabled ? undefined : { scaleX: 1.06, scaleY: 0.94 }}
      transition={LIQUID}
      onPointerDown={(e) => { press(e); onPointerDown?.(e); }}
      className={`relative isolate inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${SIZES[size]} ${tone === "leaf" ? "liquid-leaf" : "liquid-clear"} ${className}`}
      {...rest}
    >
      <span aria-hidden className="pointer-events-none absolute inset-x-3 top-0.5 h-2/5 rounded-full bg-linear-to-b from-white/45 to-transparent" />
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden
          className={`pointer-events-none absolute rounded-full ${tone === "leaf" ? "bg-white/40" : "bg-leaf/20"}`}
          style={{ left: r.x - r.size / 2, top: r.y - r.size / 2, width: r.size, height: r.size }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          onAnimationComplete={() => setRipples((all) => all.filter((x) => x.id !== r.id))}
        />
      ))}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
