"use client";

import { motion } from "framer-motion";
import { Ellipsis } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { viewsFor } from "@/lib/reducer";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import type { ViewId } from "@/lib/types";
import { GLIDE, LIQUID, SETTLE } from "../ui/motion";
import { Sheet } from "../ui/Sheet";
import { NAV, useWaiting } from "./nav";

const Dot = () => <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={LIQUID} className="absolute -top-1 -right-1.5 size-2.5 rounded-full bg-[#e2525f] ring-2 ring-white"><span className="sr-only">Updated</span></motion.span>;

/** The student app keeps a floating dock at every size. The others use it on phones only, with a side bar on computers. */
export function Dock() {
  const { state, portal, dispatch } = useApp();
  const waiting = useWaiting();
  const t = useT();
  const [more, setMore] = useState(false);
  const views: ViewId[] = state.account ? viewsFor(state.account) : [];
  const fits = portal === "student" || views.length <= 5;
  // Every item stays in the bar. When they don't fit a phone, the bar scrolls sideways instead of hiding them under More.
  const shown = views;
  const rest: ViewId[] = [];
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!fits) bar.current?.querySelector<HTMLElement>("[aria-current=page]")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }, [fits, state.view]);
  const open = (view: ViewId) => { dispatch({ type: "view", view }); setMore(false); };
  const width = !fits ? "w-[4.75rem] shrink-0 snap-center" : views.length > 7 && fits ? "w-[11.5vw] max-w-[5.25rem] sm:w-[5.25rem]" : views.length > 6 && fits ? "w-[13vw] max-w-[5.5rem] sm:w-[5.5rem]" : views.length > 5 && fits ? "w-[15vw] max-w-24 sm:w-24" : "w-[18.2vw] max-w-28 sm:w-28";
  const look = (active: boolean) => `relative flex min-h-14 ${width} flex-col items-center justify-center gap-0.5 rounded-full ${views.length > 7 ? "text-[9px] min-[380px]:text-[10px] min-[420px]:text-[11px]" : "text-[11px] min-[400px]:text-xs"} font-semibold transition-colors ${active ? "text-white" : "text-soft hover:text-ink"}`;
  const bubble = <motion.span layoutId="dock-bubble" transition={GLIDE} className="liquid-leaf absolute inset-0 rounded-full" />;
  return (
    <nav aria-label="Main" className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-2 pb-[max(0.875rem,env(safe-area-inset-bottom))] ${portal === "student" ? "" : "lg:hidden"}`}>
      <motion.div initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...SETTLE, delay: 0.25 }} ref={bar} className={`glass pointer-events-auto flex rounded-full p-1.5 ${fits ? "" : "max-w-full snap-x overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"}`}>
        {shown.map((id) => {
          const { label, Icon } = NAV[id];
          const active = state.view === id;
          return (
            <motion.button key={id} type="button" aria-current={active ? "page" : undefined} onClick={() => open(id)} whileHover={{ scale: 1.04 }} whileTap={{ scaleX: 1.06, scaleY: 0.94 }} transition={LIQUID} className={look(active)}>
              {active && bubble}
              <span className="relative"><Icon size={20} aria-hidden />{waiting[id] && <Dot />}</span>
              <span className="relative">{t(label)}</span>
            </motion.button>
          );
        })}
        {rest.length > 0 && (
          <motion.button type="button" onClick={() => setMore(true)} whileTap={{ scaleX: 1.06, scaleY: 0.94 }} transition={LIQUID} className={look(rest.includes(state.view))}>
            {rest.includes(state.view) && bubble}
            <span className="relative"><Ellipsis size={20} aria-hidden />{rest.some((id) => waiting[id]) && <Dot />}</span>
            <span className="relative">More</span>
          </motion.button>
        )}
      </motion.div>
      {rest.length > 0 && (
        <Sheet open={more} onClose={() => setMore(false)} title="More">
          <ul className="grid gap-3">
            {rest.map((id) => {
              const { label, Icon } = NAV[id];
              return <li key={id}><button type="button" aria-current={state.view === id ? "page" : undefined} onClick={() => open(id)} className="liquid-clear flex min-h-14 w-full items-center gap-4 rounded-3xl px-5 text-left font-bold"><span className="relative text-leaf"><Icon size={22} aria-hidden />{waiting[id] && <Dot />}</span>{t(label)}</button></li>;
            })}
          </ul>
        </Sheet>
      )}
    </nav>
  );
}
