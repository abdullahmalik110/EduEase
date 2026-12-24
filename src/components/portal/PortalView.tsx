"use client";

import { AnimatePresence, motion } from "framer-motion";
import { HandHeart, Landmark, Sprout } from "lucide-react";
import { useApp } from "@/lib/store";
import type { PortalTab } from "@/lib/types";
import { SETTLE } from "../ui/motion";
import { Segmented } from "../ui/Segmented";
import { FoundationGateway } from "./FoundationGateway";
import { GovernmentDesk } from "./GovernmentDesk";
import { RequestForm } from "./RequestForm";

const TABS: Record<PortalTab, { title: string; note: string; View: () => React.ReactNode }> = {
  request: { title: "Ask for help, privately", note: "For a child who has lost a parent, is working, or may have to leave school.", View: RequestForm },
  government: { title: "Government desk", note: "What a reviewer sees. Every decision here is made by a person and recorded.", View: GovernmentDesk },
  foundation: { title: "Foundation gateway", note: "What a donor sees. Groups of verified students, never a name, ID or address.", View: FoundationGateway },
};

export function PortalView() {
  const { state, dispatch } = useApp();
  const { title, note, View } = TABS[state.portalTab];
  return (
    <>
      <Segmented id="portal-tab" label="Support portal" value={state.portalTab} onChange={(tab) => dispatch({ type: "view", view: "support", tab })}
        options={[{ value: "request", label: "Get help", icon: <HandHeart size={16} /> }, { value: "government", label: "Government", icon: <Landmark size={16} /> }, { value: "foundation", label: "Foundations", icon: <Sprout size={16} /> }]} />
      <AnimatePresence mode="wait">
        <motion.div key={state.portalTab} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, x: -16, transition: { duration: 0.12 } }}>
          <h1 className="mt-6 text-[32px] leading-tight font-extrabold sm:text-4xl">{title}</h1>
          <p className="mt-1 max-w-2xl text-lg text-soft">{note}</p>
          <div className="mt-6"><View /></div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
