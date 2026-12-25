"use client";

import { motion } from "framer-motion";
import { viewsFor } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/language";
import { GLIDE } from "../ui/motion";
import { NAV, useWaiting } from "./nav";

/** Navigation for the office apps on a computer. */
export function SideBar() {
  const { state, dispatch } = useApp();
  const waiting = useWaiting();
  const t = useT();
  if (!state.account) return null;
  return (
    <nav aria-label="Main" className="glass sticky top-24 hidden w-56 shrink-0 self-start rounded-[28px] p-2.5 lg:block">
      <ul className="grid gap-1">
        {viewsFor(state.account).map((id) => {
          const { label, Icon } = NAV[id];
          const active = state.view === id;
          return (
            <li key={id}>
              <button type="button" aria-current={active ? "page" : undefined} onClick={() => dispatch({ type: "view", view: id })} className={`relative flex min-h-12 w-full items-center gap-3 rounded-[20px] px-4 text-[15px] font-semibold transition-colors ${active ? "text-white" : "text-soft hover:bg-white/60 hover:text-ink"}`}>
                {active && <motion.span layoutId="side-bubble" transition={GLIDE} className="liquid-leaf absolute inset-0 rounded-[20px]" />}
                <Icon size={19} className="relative" aria-hidden />
                <span className="relative flex-1 text-left">{t(label)}</span>
                {waiting[id] && <span className="relative size-2.5 rounded-full bg-[#e2525f] ring-2 ring-white"><span className="sr-only">Needs attention</span></span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
