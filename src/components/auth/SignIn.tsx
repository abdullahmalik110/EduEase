"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/lib/store";
import type { Portal } from "@/lib/types";
import { Guilloche } from "../passport/Guilloche";
import { Logo } from "../shell/TopBar";
import { Stagger } from "../ui/Glass";
import { LIQUID, rise } from "../ui/motion";
import { AccountList } from "./AccountList";
import { PORTALS } from "./portals";

export function SignIn() {
  const { dispatch } = useApp();
  const [portal, setPortal] = useState<Portal>();
  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-14">
      <Stagger className="relative">
        <Guilloche className="pointer-events-none absolute top-1/2 left-1/2 size-[560px] max-w-full -translate-x-1/2 -translate-y-1/2 opacity-25" />
        <motion.div variants={rise} className="relative"><Logo className="size-16" /></motion.div>
        <motion.h1 variants={rise} className="relative mt-6 text-[40px] leading-[1.05] font-extrabold sm:text-6xl">Sign in to EduEase</motion.h1>
        <motion.p variants={rise} className="relative mt-4 max-w-md text-lg text-soft">One passport for your school, your results and the help you qualify for.</motion.p>
      </Stagger>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={portal ?? "all"} exit={{ opacity: 0, x: portal ? 24 : -24, transition: { duration: 0.12 } }}>
          {portal ? (
            <Stagger className="glass rounded-[32px] p-5 sm:p-7">
              <motion.button variants={rise} type="button" onClick={() => setPortal(undefined)} className="-ml-1 flex min-h-11 items-center gap-2 px-1 text-sm font-bold text-leaf"><ArrowLeft size={17} aria-hidden /> All sign-ins</motion.button>
              <motion.h2 variants={rise} className="mt-1 text-xl font-bold">{PORTALS[portal].title}</motion.h2>
              <motion.p variants={rise} className="mt-1 mb-4 text-soft">Choose a demo account. No password needed, and every person is invented.</motion.p>
              <AccountList portal={portal} onPick={(id) => dispatch({ type: "sign-in", id })} />
            </Stagger>
          ) : (
            <Stagger className="glass rounded-[32px] p-5 sm:p-7">
              <motion.h2 variants={rise} className="text-xl font-bold">Who is signing in?</motion.h2>
              <motion.p variants={rise} className="mt-1 mb-4 text-soft">Each one opens its own dashboard.</motion.p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {(Object.keys(PORTALS) as Portal[]).map((id) => {
                  const { label, note, tint, Icon } = PORTALS[id];
                  return (
                    <motion.li key={id} variants={rise}>
                      <motion.button type="button" whileHover={{ scale: 1.03 }} whileTap={{ scaleX: 1.04, scaleY: 0.95 }} transition={LIQUID} onClick={() => setPortal(id)} className="liquid-clear flex h-full w-full items-center gap-4 rounded-3xl p-4 text-left sm:flex-col sm:items-start">
                        <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tint}`}><Icon size={24} /></span>
                        <span><span className="block text-lg font-bold">{label}</span><span className="block text-sm text-soft">{note}</span></span>
                      </motion.button>
                    </motion.li>
                  );
                })}
              </ul>
            </Stagger>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
