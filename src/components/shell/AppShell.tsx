"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { AppProvider, useApp } from "@/lib/store";
import type { ViewId } from "@/lib/types";
import { CompanionOrb } from "../agent/CompanionOrb";
import { CompanionView } from "../agent/CompanionView";
import { OpportunityPopup } from "../agent/OpportunityPopup";
import { Orb } from "../agent/Orb";
import { TraceDrawer } from "../agent/TraceDrawer";
import { PassportView } from "../passport/PassportView";
import { PathwaysView } from "../pathways/PathwaysView";
import { PortalView } from "../portal/PortalView";
import { SETTLE } from "../ui/motion";
import { Toasts } from "../ui/Toasts";
import { Ambient } from "./Ambient";
import { Dock } from "./Dock";
import { TopBar } from "./TopBar";

const VIEWS: Record<ViewId, () => React.ReactNode> = {
  passport: PassportView, pathways: PathwaysView, companion: CompanionView, support: PortalView,
};
const viewFromHash = () => {
  const id = window.location.hash.slice(1);
  return id in VIEWS ? (id as ViewId) : undefined;
};

export function AppShell() {
  return (
    <MotionConfig reducedMotion="user">
      <Ambient />
      <AppProvider fallback={<div className="grid min-h-dvh place-items-center" role="status"><div className="grid justify-items-center gap-4"><Orb size={88} /><p className="font-semibold text-soft">Opening your passport</p></div></div>}>
        <Frame />
      </AppProvider>
    </MotionConfig>
  );
}

function Frame() {
  const { state, dispatch } = useApp();
  const { view, studentId } = state;
  const first = useRef(true);
  const View = VIEWS[view];

  // The view lives in the address, so Back works and a view can be linked.
  useEffect(() => {
    const sync = () => dispatch({ type: "view", view: viewFromHash() ?? "passport" });
    if (viewFromHash()) sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [dispatch]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if ((viewFromHash() ?? "passport") !== view) window.location.hash = view;
  }, [view]);

  return (
    <>
      <TopBar />
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}>
        <motion.main
          key={`${view}-${studentId}`}
          initial={{ opacity: 0, y: 18, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SETTLE }} exit={{ opacity: 0, y: -12, scale: 0.99, transition: { duration: 0.14 } }}
          className="mx-auto w-full max-w-6xl px-4 pt-6 pb-44 sm:px-6 sm:pt-8"
        >
          <View />
          <p className="mt-10 text-center text-[13px] text-soft">HackX 2026 prototype. All people, schools, awards and amounts are invented.</p>
        </motion.main>
      </AnimatePresence>
      <CompanionOrb />
      <OpportunityPopup />
      <Dock />
      <TraceDrawer />
      <Toasts />
    </>
  );
}
