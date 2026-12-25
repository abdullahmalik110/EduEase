"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, CalendarDays, ChartColumn, MessageSquareWarning, PlaySquare, Star } from "lucide-react";
import { useState } from "react";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";
import { ComplaintsPanel } from "./ComplaintsPanel";
import { MarksPanel } from "./MarksPanel";
import { LecturesPanel } from "./LecturesPanel";
import { ReviewsPanel } from "./ReviewsPanel";
import { TodayPanel } from "./TodayPanel";

type Tab = "today" | "marks" | "lectures" | "reviews" | "complaints";

export function SchoolView() {
  const { state } = useApp();
  const school = schoolOf(state);
  const [tab, setTab] = useState<Tab>("today");
  return (
    <>
      <Pill tone="leaf"><BadgeCheck size={14} aria-hidden /> Verified school</Pill>
      <h1 className="mt-3 text-[30px] leading-tight font-extrabold sm:text-4xl">{school.name}</h1>
      <p className="mt-1 text-lg text-soft">{school.className}. Head: {school.head}. {school.studentCount.toLocaleString("en-PK")} students.</p>
      <div className="mt-5"><Segmented id="school-tab" label="School" value={tab} onChange={setTab} options={[
        { value: "today", label: "Today", icon: <CalendarDays size={16} /> }, { value: "marks", label: "Courses and marks", icon: <ChartColumn size={16} /> }, { value: "lectures", label: "Lectures", icon: <PlaySquare size={16} /> },
        { value: "reviews", label: "Reviews", icon: <Star size={16} /> }, { value: "complaints", label: "Complaints", icon: <MessageSquareWarning size={16} /> }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-6">
          {tab === "today" ? <TodayPanel /> : tab === "marks" ? <MarksPanel /> : tab === "lectures" ? <LecturesPanel /> : tab === "reviews" ? <ReviewsPanel onComplain={() => setTab("complaints")} /> : <ComplaintsPanel />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
