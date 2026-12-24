"use client";

import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { Guilloche } from "../passport/Guilloche";
import { Logo } from "../shell/TopBar";
import { Stagger } from "../ui/Glass";
import { rise } from "../ui/motion";
import { AccountList } from "./AccountList";
import { PORTALS } from "./portals";

/** Each app has its own sign-in and never mentions the others. */
export function SignIn() {
  const { portal, dispatch } = useApp();
  const { title, note, who } = PORTALS[portal];
  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-14">
      <Stagger className="relative">
        <Guilloche className="pointer-events-none absolute top-1/2 left-1/2 size-[560px] max-w-full -translate-x-1/2 -translate-y-1/2 opacity-25" />
        <motion.div variants={rise} className="relative"><Logo className="size-16" /></motion.div>
        <motion.h1 variants={rise} className="relative mt-6 text-[40px] leading-[1.05] font-extrabold sm:text-6xl">{title}</motion.h1>
        <motion.p variants={rise} className="relative mt-4 max-w-md text-lg text-soft">{note}</motion.p>
      </Stagger>
      <Stagger className="glass rounded-[32px] p-5 sm:p-7">
        <motion.h2 variants={rise} className="text-xl font-bold">{who}</motion.h2>
        <motion.p variants={rise} className="mt-1 mb-4 text-soft">Choose a demo account. No password needed, and every person is invented.</motion.p>
        <AccountList onPick={(id) => dispatch({ type: "sign-in", id })} />
      </Stagger>
    </main>
  );
}
