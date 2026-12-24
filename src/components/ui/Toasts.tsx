"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useEffect } from "react";
import type { Toast } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { SETTLE } from "./motion";

export function Toasts() {
  const { state } = useApp();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-60 flex flex-col items-center gap-2 px-4">
      <AnimatePresence>{state.toasts.map((t) => <Item key={t.id} toast={t} />)}</AnimatePresence>
    </div>
  );
}

function Item({ toast }: { toast: Toast }) {
  const { dispatch } = useApp();
  useEffect(() => {
    const timer = setTimeout(() => dispatch({ type: "toast-close", id: toast.id }), 4200);
    return () => clearTimeout(timer);
  }, [dispatch, toast]);
  return (
    <motion.div layout initial={{ opacity: 0, y: -24, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -14, scale: 0.96 }} transition={SETTLE}
      className="glass flex max-w-md items-start gap-3 rounded-3xl bg-white/85! py-3 pr-5 pl-3">
      <span className="liquid-leaf grid size-8 shrink-0 place-items-center rounded-full"><Check size={16} strokeWidth={3} /></span>
      <div className="text-sm"><p className="font-bold">{toast.title}</p>{toast.detail && <p className="text-soft">{toast.detail}</p>}</div>
    </motion.div>
  );
}
