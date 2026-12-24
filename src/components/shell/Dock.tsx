"use client";

import { motion } from "framer-motion";
import { Banknote, ClipboardCheck, FileCheck, HandHeart, IdCard, LayoutDashboard, MessageSquareWarning, NotebookPen, Route, ScrollText, School, Sparkles, Star, UsersRound } from "lucide-react";
import { schoolOf, viewsFor } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { ViewId } from "@/lib/types";
import { GLIDE, LIQUID, SETTLE } from "../ui/motion";

const ITEMS: { id: ViewId; label: string; Icon: typeof IdCard }[] = [
  { id: "passport", label: "Passport", Icon: IdCard },
  { id: "pathways", label: "Pathways", Icon: Route },
  { id: "school", label: "School", Icon: School },
  { id: "companion", label: "Companion", Icon: Sparkles },
  { id: "support", label: "Support", Icon: HandHeart },
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "classes", label: "Class", Icon: NotebookPen },
  { id: "concerns", label: "Complaints", Icon: MessageSquareWarning },
  { id: "feedback", label: "Reviews", Icon: Star },
  { id: "checks", label: "Quizzes", Icon: ClipboardCheck },
  { id: "district", label: "District", Icon: LayoutDashboard },
  { id: "requests", label: "Requests", Icon: FileCheck },
  { id: "schools", label: "Schools", Icon: School },
  { id: "complaints", label: "Complaints", Icon: MessageSquareWarning },
  { id: "funding", label: "Funding", Icon: Banknote },
  { id: "giving", label: "My giving", Icon: LayoutDashboard },
  { id: "groups", label: "Groups", Icon: UsersRound },
  { id: "ledger", label: "Ledger", Icon: ScrollText },
];

export function Dock() {
  const { state, dispatch } = useApp();
  const allowed = state.account ? viewsFor(state.account) : [];
  const items = ITEMS.filter((i) => allowed.includes(i.id));
  const waiting: Partial<Record<ViewId, boolean>> = {
    passport: state.passportNews, school: state.schoolNews,
    checks: state.quizChecks.some((c) => c.status === "held" && state.students[c.studentId].schoolId === schoolOf(state).id),
    concerns: state.complaints.some((c) => c.handler === "school" && c.status === "sent" && c.schoolId === schoolOf(state).id),
    requests: state.cases.some((c) => c.studentId && c.status === "review"),
    complaints: state.complaints.some((c) => c.handler === "district" && c.status === "sent"),
    groups: state.cases.some((c) => c.studentId && c.kind === "hardship" && c.status === "approved"),
  };
  return (
    <nav aria-label="Main" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      <motion.div initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...SETTLE, delay: 0.25 }} className="glass pointer-events-auto flex rounded-full p-1.5">
        {items.map(({ id, label, Icon }) => {
          const active = state.view === id;
          return (
            <motion.button
              key={id} type="button" aria-current={active ? "page" : undefined}
              onClick={() => dispatch({ type: "view", view: id })}
              whileHover={{ scale: 1.04 }} whileTap={{ scaleX: 1.06, scaleY: 0.94 }} transition={LIQUID}
              className={`relative flex min-h-14 w-[18.2vw] max-w-28 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] min-[400px]:text-xs font-semibold transition-colors sm:w-28 ${active ? "text-white" : "text-soft hover:text-ink"}`}
            >
              {active && <motion.span layoutId="dock-bubble" transition={GLIDE} className="liquid-leaf absolute inset-0 rounded-full" />}
              <span className="relative">
                <Icon size={20} aria-hidden />
                {waiting[id] && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={LIQUID} className="absolute -top-1 -right-1.5 size-2.5 rounded-full bg-[#e2525f] ring-2 ring-white"><span className="sr-only">Updated</span></motion.span>
                )}
              </span>
              <span className="relative">{label}</span>
            </motion.button>
          );
        })}
      </motion.div>
    </nav>
  );
}
