"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, PencilLine, Route } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/language";
import { Segmented } from "../ui/Segmented";
import { SETTLE } from "../ui/motion";
import { CareerExplorer } from "./CareerExplorer";
import { JobsPanel } from "./JobsPanel";
import { QuizPicker } from "./QuizPicker";

export function PathwaysView() {
  const [tab, setTab] = useState<"map" | "quiz" | "jobs">("map");
  const t = useT();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[32px] leading-tight font-extrabold sm:text-4xl">{t({ map: "Where can you go from here?", quiz: "Find your weak spots", jobs: "Verified jobs" }[tab])}</h1>
        <Segmented id="pathways-tab" label="Pathways" value={tab} onChange={setTab} options={[{ value: "map", label: t("Career map"), icon: <Route size={16} /> }, { value: "quiz", label: t("Quizzes"), icon: <PencilLine size={16} /> }, { value: "jobs", label: t("Jobs"), icon: <Briefcase size={16} /> }]} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: tab === "map" ? -24 : 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-5">
          {tab === "map" ? <CareerExplorer /> : tab === "quiz" ? <QuizPicker /> : <JobsPanel />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
