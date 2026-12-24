"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { isStudent } from "@/lib/reducer";
import { AppProvider, useApp } from "@/lib/store";
import type { ViewId } from "@/lib/types";
import { CompanionOrb } from "../agent/CompanionOrb";
import { CompanionView } from "../agent/CompanionView";
import { OpportunityPopup } from "../agent/OpportunityPopup";
import { Orb } from "../agent/Orb";
import { TraceDrawer } from "../agent/TraceDrawer";
import { PassportView } from "../passport/PassportView";
import { PathwaysView } from "../pathways/PathwaysView";
import { GivingView } from "../foundation/GivingView";
import { GroupsView } from "../foundation/GroupsView";
import { LedgerView } from "../foundation/LedgerView";
import { ComplaintsView } from "../government/ComplaintsView";
import { DistrictView } from "../government/DistrictView";
import { FundingView } from "../government/FundingView";
import { RequestsView } from "../government/RequestsView";
import { SchoolsView } from "../government/SchoolsView";
import { SignIn } from "../auth/SignIn";
import { SchoolView } from "../school/SchoolView";
import { ClassesView } from "../staff/ClassesView";
import { ConcernsView } from "../staff/ConcernsView";
import { FeedbackView } from "../staff/FeedbackView";
import { OverviewView } from "../staff/OverviewView";
import { QuizChecksView } from "../staff/QuizChecksView";
import { SupportView } from "../support/SupportView";
import { SETTLE } from "../ui/motion";
import { Toasts } from "../ui/Toasts";
import { Ambient } from "./Ambient";
import { Dock } from "./Dock";
import { TopBar } from "./TopBar";

const VIEWS: Record<ViewId, () => React.ReactNode> = {
  passport: PassportView, pathways: PathwaysView, companion: CompanionView, support: SupportView, school: SchoolView,
  overview: OverviewView, classes: ClassesView, concerns: ConcernsView, feedback: FeedbackView, checks: QuizChecksView,
  district: DistrictView, requests: RequestsView, schools: SchoolsView, complaints: ComplaintsView, funding: FundingView,
  giving: GivingView, groups: GroupsView, ledger: LedgerView,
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
        <Gate />
      </AppProvider>
    </MotionConfig>
  );
}

function Gate() {
  const { state } = useApp();
  return (
    <AnimatePresence mode="wait">
      <motion.div key={state.account ? "in" : "out"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
        {state.account ? <Frame /> : <SignIn />}
      </motion.div>
    </AnimatePresence>
  );
}

function Frame() {
  const { state, dispatch } = useApp();
  const { view, account } = state;
  const student = !!account && isStudent(account);
  const first = useRef(true);
  const View = VIEWS[view];

  // The view lives in the address, so Back works and a view can be linked.
  useEffect(() => {
    const sync = () => { const wanted = viewFromHash(); if (wanted) dispatch({ type: "view", view: wanted }); };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [dispatch]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (viewFromHash() !== view) window.location.hash = view;
  }, [view]);

  return (
    <>
      <TopBar />
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}>
        <motion.main
          key={`${view}-${account}`}
          initial={{ opacity: 0, y: 18, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SETTLE }} exit={{ opacity: 0, y: -12, scale: 0.99, transition: { duration: 0.14 } }}
          className="mx-auto w-full max-w-6xl px-4 pt-6 pb-44 sm:px-6 sm:pt-8"
        >
          <View />
          <p className="mt-10 text-center text-[13px] text-soft">HackX 2026 prototype. All people, schools, awards and amounts are invented.</p>
        </motion.main>
      </AnimatePresence>
      {student && <CompanionOrb />}
      {student && <OpportunityPopup />}
      <Dock />
      {student && <TraceDrawer />}
      <Toasts />
    </>
  );
}
