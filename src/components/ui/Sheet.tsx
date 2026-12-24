"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/lib/store";
import { SETTLE } from "./motion";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "drawer" docks to the right on wide screens. "full" covers the screen. */
  side?: "center" | "drawer" | "full";
  children: ReactNode;
  footer?: ReactNode;
}

const FOCUSABLE = 'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]';

export function Sheet(props: Props) {
  // There is no page to draw into on the server, so a sheet appears only in the browser.
  if (typeof document === "undefined") return null;
  return createPortal(<AnimatePresence>{props.open && <Panel {...props} />}</AnimatePresence>, document.body);
}

function Panel({ onClose, title, side = "center", children, footer }: Props) {
  const { dispatch } = useApp();
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [wide] = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const drawer = side === "drawer" && wide;
  const full = side === "full";

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    dispatch({ type: "sheet", delta: 1 });
    document.documentElement.style.overflow = "hidden";
    return () => {
      dispatch({ type: "sheet", delta: -1 });
      document.documentElement.style.overflow = "";
      before?.focus({ preventScroll: true });
    };
  }, [dispatch]);

  // When the focused button disappears, focus falls back to the page. Escape and Tab must still work here.
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const onLost = (e: globalThis.KeyboardEvent) => {
      if (document.activeElement !== document.body) return;
      if (e.key === "Escape") close.current();
      else if (e.key === "Tab") panel.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onLost);
    return () => document.removeEventListener("keydown", onLost);
  }, []);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); }
    if (e.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items.at(-1);
    const at = document.activeElement;
    if (e.shiftKey && (at === first || at === panel.current)) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first?.focus(); }
  }

  const away = drawer ? { x: "104%" } : { y: wide ? 60 : "100%", opacity: wide ? 0 : 1, scale: wide ? 0.96 : 1 };
  return (
    <div className={`fixed inset-0 z-50 flex ${full ? "" : drawer ? "justify-end p-3" : "items-end justify-center md:items-center md:p-6"}`}>
      <motion.div aria-hidden className="absolute inset-0 bg-[#c9d8ea]/55 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onKeyDown={onKeyDown}
        initial={away} animate={{ x: 0, y: 0, opacity: 1, scale: 1 }} exit={{ ...away, transition: { duration: 0.22, ease: "easeIn" } }} transition={SETTLE}
        className={`glass relative flex w-full flex-col overflow-hidden bg-[#f8fafd]/90! outline-none ${full ? "h-dvh rounded-none! bg-[#f3f7fc]!" : drawer ? "h-full max-w-lg rounded-[32px]" : "max-h-[92dvh] rounded-t-[32px] md:max-h-[88dvh] md:max-w-2xl md:rounded-[32px]"}`}
      >
        <header className="flex items-center justify-between gap-4 px-5 pt-5 pb-3 sm:px-7">
          <h2 id={titleId} className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="glass-inset grid size-11 shrink-0 place-items-center rounded-full text-soft hover:text-ink"><X size={20} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 sm:px-7"><div className={full ? "mx-auto max-w-3xl" : ""}>{children}</div></div>
        {footer && <footer className="border-t border-white bg-white/60 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-7">{footer}</footer>}
      </motion.div>
    </div>
  );
}
