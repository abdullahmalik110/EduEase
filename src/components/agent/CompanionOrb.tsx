"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { react } from "@/lib/companion";
import { useApp } from "@/lib/store";
import { LIQUID, SETTLE } from "../ui/motion";
import { Sheet } from "../ui/Sheet";
import { AskBar } from "./AskBar";
import { Orb } from "./Orb";

export function CompanionOrb() {
  const { state, student, earned } = useApp();
  const [open, setOpen] = useState(false);
  const shown = state.view !== "companion" && state.popup.length === 0;
  // New points are good news, wherever they came from.
  const before = useRef({ id: student.id, earned });
  useEffect(() => {
    if (before.current.id === student.id && earned > before.current.earned) react("excited");
    before.current = { id: student.id, earned };
  }, [student.id, earned]);
  return (
    <>
      <AnimatePresence>
        {shown && (
          <motion.button type="button" onClick={() => setOpen(true)} aria-label="Ask the EduEase companion"
            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} whileHover={{ scale: 1.08 }} whileTap={{ scaleX: 1.12, scaleY: 0.88 }} transition={LIQUID}
            className="fixed right-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-40 rounded-full lg:right-8 lg:bottom-6"><Orb size={62} /></motion.button>
        )}
      </AnimatePresence>
      <Sheet open={open} onClose={() => setOpen(false)} title="EduEase companion">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={SETTLE} className="grid justify-items-center gap-5 pt-2 text-center">
          <Orb size={104} />
          <p className="max-w-sm text-lg">Hi {student.name.split(" ")[0]}. Tell me what is hard right now. Private details are hidden before anyone else sees them.</p>
          <AskBar onSent={() => setOpen(false)} />
        </motion.div>
      </Sheet>
    </>
  );
}
