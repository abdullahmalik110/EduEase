"use client";

import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { Guilloche } from "../passport/Guilloche";
import { Logo } from "../shell/TopBar";
import { Stagger } from "../ui/Glass";
import { rise } from "../ui/motion";
import { AccountList } from "./AccountList";

export function SignIn() {
  const { dispatch } = useApp();
  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-14">
      <Stagger className="relative">
        <Guilloche className="pointer-events-none absolute top-1/2 left-1/2 size-[560px] max-w-full -translate-x-1/2 -translate-y-1/2 opacity-25" />
        <motion.div variants={rise} className="relative"><Logo className="size-16" /></motion.div>
        <motion.h1 variants={rise} className="relative mt-6 text-[40px] leading-[1.05] font-extrabold sm:text-6xl">Sign in to EduEase</motion.h1>
        <motion.p variants={rise} className="relative mt-4 max-w-md text-lg text-soft">One passport for your school, your results and the help you qualify for.</motion.p>
      </Stagger>
      <Stagger className="glass rounded-[32px] p-5 sm:p-7">
        <motion.h2 variants={rise} className="text-xl font-bold">Choose a demo account</motion.h2>
        <motion.p variants={rise} className="mt-1 mb-4 text-soft">No password needed. Every person here is invented.</motion.p>
        <AccountList onPick={(id) => dispatch({ type: "sign-in", id })} />
      </Stagger>
    </main>
  );
}
