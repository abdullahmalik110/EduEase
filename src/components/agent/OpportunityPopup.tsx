"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, X, Zap } from "lucide-react";
import { useEffect } from "react";
import { useApp } from "@/lib/store";
import { isLive } from "@/lib/summary";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Orb } from "./Orb";
import { WhyMatch } from "./WhyMatch";

/** Appears by itself when a programme starts to match: on arrival, and again when new points unlock one. */
export function OpportunityPopup() {
  const { state, dispatch, matches, myCases, myJobs, student, apply } = useApp();
  const applied = new Set([...myCases.filter(isLive).map((c) => c.programmeId), ...myJobs.map((a) => a.jobId)]);
  const eligible = matches.filter((m) => m.eligible && m.programme.kind !== "aid" && !applied.has(m.programme.id));
  const fresh = eligible.filter((m) => !state.announced[student.id].includes(m.programme.id)).map((m) => m.programme.id);
  const freshKey = fresh.join();
  // The student can turn these off in Settings. Matches still wait in Ask AI and Pathways.
  const clear = state.prefs[student.id].popups && state.sheets === 0 && !state.run && state.popup.length === 0;

  useEffect(() => {
    if (!freshKey || !clear) return;
    const timer = setTimeout(() => dispatch({ type: "popup", ids: freshKey.split(",") }), 1600);
    return () => clearTimeout(timer);
  }, [freshKey, clear, dispatch]);

  const top = matches.find((m) => m.programme.id === state.popup[0]);
  const others = eligible.length - 1;
  return (
    <AnimatePresence>
      {top && state.sheets === 0 && (
        <motion.aside key={top.programme.id} role="region" aria-label="New match"
          initial={{ opacity: 0, y: 160, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 90, scale: 0.92, transition: { duration: 0.2 } }} transition={{ ...SETTLE, damping: 19 }}
          className="fixed inset-x-3 bottom-[calc(5.9rem+env(safe-area-inset-bottom))] z-40 mx-auto max-h-[calc(100dvh-11rem)] max-w-xl overflow-y-auto rounded-[32px] shadow-[0_40px_90px_-24px_rgb(24_52_88/0.45)]">
          <div className="glass rounded-[32px] bg-white/90! p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <Orb size={52} />
              <div className="min-w-0 flex-1" role="status">
                <p className="text-sm font-semibold text-leaf-deep">{top.programme.kind === "job" ? "A verified job matches you" : "A new award matches you"}</p>
                <h2 className="text-xl leading-tight font-extrabold sm:text-2xl">{top.programme.title}</h2>
                <p className="text-sm text-soft">{top.programme.provider}</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => dispatch({ type: "popup-close" })} className="glass-inset grid size-11 shrink-0 place-items-center rounded-full text-soft hover:text-ink"><X size={18} /></button>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-leaf">{top.programme.award}</p>
            <p className="text-sm text-soft">{top.programme.awardNote}. Closes in {top.programme.closesInDays} days.</p>
            <div className="mt-4 rounded-3xl bg-mint/60 p-4">
              <Pill tone="leaf" className="mb-3 bg-white!"><BadgeCheck size={14} aria-hidden /> Why you match</Pill>
              <WhyMatch results={top.results} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <LiquidButton data-mood="excited" size="lg" className="flex-auto whitespace-nowrap" onClick={() => apply(top.programme.id)}><Zap size={18} fill="currentColor" aria-hidden /> Apply in one tap</LiquidButton>
              {others > 0 && <LiquidButton size="lg" tone="clear" onClick={() => { dispatch({ type: "popup-close" }); dispatch({ type: "view", view: "programmes" }); }}>{others} more</LiquidButton>}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
