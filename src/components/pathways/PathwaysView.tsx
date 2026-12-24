"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PencilLine, Route } from "lucide-react";
import { useState } from "react";
import { Segmented } from "../ui/Segmented";
import { SETTLE } from "../ui/motion";
import { CareerExplorer } from "./CareerExplorer";
import { QuizPicker } from "./QuizPicker";

export function PathwaysView() {
  const [tab, setTab] = useState<"map" | "quiz">("map");
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[32px] leading-tight font-extrabold sm:text-4xl">{tab === "map" ? "Where can you go from here?" : "Find your weak spots"}</h1>
        <Segmented id="pathways-tab" label="Pathways" value={tab} onChange={setTab} options={[{ value: "map", label: "Career map", icon: <Route size={16} /> }, { value: "quiz", label: "Quizzes", icon: <PencilLine size={16} /> }]} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: tab === "map" ? -24 : 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-5">
          {tab === "map" ? <CareerExplorer /> : <QuizPicker />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
