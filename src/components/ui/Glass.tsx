"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { rise, stagger } from "./motion";

/** A frosted card that springs in with its siblings when placed inside Stagger. */
export function Glass({ className = "", ...rest }: HTMLMotionProps<"section">) {
  return <motion.section variants={rise} className={`glass rounded-[28px] p-5 sm:p-7 ${className}`} {...rest} />;
}

export function Stagger({ className = "", ...rest }: HTMLMotionProps<"div">) {
  return <motion.div variants={stagger} initial="hidden" animate="show" className={className} {...rest} />;
}
