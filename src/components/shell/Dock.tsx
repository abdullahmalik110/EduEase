"use client";

import { motion } from "framer-motion";
import { HandHeart, IdCard, Route, Sparkles } from "lucide-react";
import { useApp } from "@/lib/store";
import type { ViewId } from "@/lib/types";
import { GLIDE, LIQUID, SETTLE } from "../ui/motion";

const ITEMS: { id: ViewId; label: string; Icon: typeof IdCard }[] = [
  { id: "passport", label: "Passport", Icon: IdCard },
  { id: "pathways", label: "Pathways", Icon: Route },
  { id: "companion", label: "Companion", Icon: Sparkles },
  { id: "support", label: "Support", Icon: HandHeart },
];

export function Dock() {
  const { state, dispatch } = useApp();
  return (
    <nav aria-label="Main" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      <motion.div initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...SETTLE, delay: 0.25 }} className="glass pointer-events-auto flex rounded-full p-1.5">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = state.view === id;
          return (
            <motion.button
              key={id} type="button" aria-current={active ? "page" : undefined}
              onClick={() => dispatch({ type: "view", view: id })}
              whileHover={{ scale: 1.04 }} whileTap={{ scaleX: 1.06, scaleY: 0.94 }} transition={LIQUID}
              className={`relative flex min-h-14 w-[21vw] max-w-28 flex-col items-center justify-center gap-0.5 rounded-full text-xs font-semibold transition-colors sm:w-28 ${active ? "text-white" : "text-soft hover:text-ink"}`}
            >
              {active && <motion.span layoutId="dock-bubble" transition={GLIDE} className="liquid-leaf absolute inset-0 rounded-full" />}
              <span className="relative">
                <Icon size={20} aria-hidden />
                {id === "passport" && state.passportNews && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={LIQUID} className="absolute -top-1 -right-1.5 size-2.5 rounded-full bg-[#e2525f] ring-2 ring-white"><span className="sr-only">Updated</span></motion.span>
                )}
              </span>
              <span className="relative">{label}</span>
            </motion.button>
          );
        })}
      </motion.div>
    </nav>
  );
}
