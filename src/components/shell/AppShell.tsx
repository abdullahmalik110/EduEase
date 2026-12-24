"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { viewsFor } from "@/lib/reducer";
import { useLang, useT } from "@/lib/language";
import { AppProvider, useApp } from "@/lib/store";
import type { Portal, ViewId } from "@/lib/types";
import { SignIn } from "../auth/SignIn";
import { Offline } from "./Offline";
import { SETTLE } from "../ui/motion";
import { Toasts } from "../ui/Toasts";
import { Ambient } from "./Ambient";
import { Dock } from "./Dock";
import { SideBar } from "./SideBar";
import { Logo } from "./Logo";
import { TopBar } from "./TopBar";
import { UrduText } from "./UrduText";

export type Views = Partial<Record<ViewId, () => ReactNode>>;
interface Props { portal: Portal; views: Views; /** Shown over every view, such as the student's companion. */ extras?: ReactNode }

/** The frame that all five roles share. Each role brings only its own views, so no role ships another's screens. */
export function AppShell({ portal, views, extras }: Props) {
  // Sheets are drawn outside this element, so the colour is also set on the document.
  useEffect(() => { document.documentElement.dataset.portal = portal; }, [portal]);
  return (
    <MotionConfig reducedMotion="user">
      <div data-portal={portal}>
      <Ambient />
      <AppProvider portal={portal} fallback={<div className="grid min-h-dvh place-items-center" role="status"><div className="grid justify-items-center gap-4"><Logo className="size-16 animate-pulse" /><p className="font-semibold text-soft">Opening EduEase</p></div></div>}>
        <Gate views={views} extras={extras} />
      </AppProvider>
      </div>
    </MotionConfig>
  );
}

export function Gate(props: Omit<Props, "portal">) {
  const { state } = useApp();
  return (
    <AnimatePresence mode="wait">
      <motion.div key={state.account ? "in" : "out"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
        {state.account ? <Frame {...props} /> : <SignIn />}
      </motion.div>
    </AnimatePresence>
  );
}

function Frame({ views, extras }: Omit<Props, "portal">) {
  const { state, portal, dispatch } = useApp();
  const { view, account } = state;
  const first = useRef(true);
  const View = views[view];
  const office = portal !== "student";
  const lang = useLang();
  const t = useT();

  // The view lives in the address, so Back works and a view can be linked.
  useEffect(() => {
    const sync = () => {
      const wanted = window.location.hash.slice(1) as ViewId;
      if (account && viewsFor(account).includes(wanted)) dispatch({ type: "view", view: wanted });
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [dispatch, account]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (window.location.hash.slice(1) !== view) window.location.hash = view;
  }, [view]);

  return (
    <>
      <TopBar />
      <div className="px-3"><Offline /></div>
      <div className={office ? "mx-auto flex max-w-7xl gap-2 lg:px-6" : ""}>
        {office && <SideBar />}
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}>
            <motion.main
              key={`${view}-${account}`}
              initial={{ opacity: 0, y: 18, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SETTLE }} exit={{ opacity: 0, y: -12, scale: 0.99, transition: { duration: 0.14 } }}
              lang={lang} dir={lang === "ur" ? "rtl" : "ltr"}
              className={`mx-auto w-full max-w-6xl px-4 pt-6 pb-44 sm:px-6 sm:pt-8 ${office ? "lg:pb-16" : ""}`}
            >
              {View && <View />}
              <p className="mt-10 text-center text-[13px] text-soft">{t("HackX 2026 prototype. All people, schools, employers, awards and amounts are invented.")}</p>
            </motion.main>
          </AnimatePresence>
        </div>
      </div>
      {extras}
      {portal === "student" && <UrduText />}
      <Dock />
      <Toasts />
    </>
  );
}
