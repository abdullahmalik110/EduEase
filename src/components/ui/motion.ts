import type { Transition, Variants } from "framer-motion";

export const LIQUID: Transition = { type: "spring", stiffness: 450, damping: 18 };
export const GLIDE: Transition = { type: "spring", stiffness: 420, damping: 34 };
export const SETTLE: Transition = { type: "spring", stiffness: 210, damping: 24 };

export const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } } };
export const rise: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: SETTLE },
};
