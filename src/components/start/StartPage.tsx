"use client";

import { MotionConfig, motion } from "framer-motion";
import { ArrowRight, KeyRound } from "lucide-react";
import { DEMO_PASSWORD, usernameOf } from "@/data/logins";
import { ACCOUNTS } from "@/data/schools";
import { appHref } from "@/lib/links";
import type { Portal } from "@/lib/types";
import { PORTALS } from "../auth/portals";
import { Ambient } from "../shell/Ambient";
import { Logo } from "../shell/Logo";
import { Stagger } from "../ui/Glass";
import { LIQUID, rise } from "../ui/motion";

const ORDER: Portal[] = ["student", "government", "school", "foundation", "employer"];

/** Links the five roles for a demo. Inside a role nothing leads to another one. */
export function StartPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Ambient />
      <main className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-16">
        <Stagger>
          <motion.div variants={rise} className="flex items-center gap-4"><Logo className="size-14" /><h1 className="text-[40px] leading-none font-extrabold sm:text-6xl">EduEase</h1></motion.div>
          <motion.p variants={rise} className="mt-5 max-w-2xl text-lg text-soft">One app for the whole school system, with five roles: student, school, government, NGO and employer. Tap a person to open their role with the login filled in.</motion.p>
          <motion.p variants={rise} className="glass mt-6 inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-3xl px-5 py-3.5 text-[15px]"><KeyRound size={18} className="text-leaf" aria-hidden /> Password for every demo login: <strong className="font-mono">{DEMO_PASSWORD}</strong></motion.p>
          <motion.p variants={rise} className="mt-4 max-w-2xl text-[15px] text-soft"><strong className="text-ink">Working today:</strong> every screen here, signed records, the AI reading of messages, on-device face blurring and quiz supervision, and all the rules. <strong className="text-ink">Simulated:</strong> links to NADRA, boards and payments, and sign-in checked on a server. All people and amounts are invented.</motion.p>
        </Stagger>
        <Stagger className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {ORDER.map((portal, i) => {
            const { label, note, Icon } = PORTALS[portal];
            return (
              <motion.section key={portal} data-portal={portal} variants={rise} className={`glass flex flex-col rounded-[28px] p-5 sm:p-6 ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"}`}>
                <div className="flex items-center gap-4"><span className="liquid-leaf grid size-14 shrink-0 place-items-center rounded-[20px]"><Icon size={26} aria-hidden /></span><h2 className="text-2xl font-extrabold">{label}</h2></div>
                <p className="mt-3 text-[15px] text-soft">{note}</p>
                <ul className="mt-auto grid gap-3 pt-5">
                  {ACCOUNTS.filter((a) => a.portal === portal).map((a) => (
                    <li key={a.id}>
                      <motion.a href={appHref(portal, usernameOf(a.name))} whileHover={{ scale: 1.02 }} whileTap={{ scaleX: 1.03, scaleY: 0.95 }} transition={LIQUID} className="liquid-clear flex items-center gap-3 rounded-3xl px-4 py-3.5">
                        <span className="min-w-0 flex-1"><span className="block font-bold">{a.name}</span><span className="block text-sm text-soft">{a.role}</span><span className="mt-1 block font-mono text-[13px] text-leaf-deep">{usernameOf(a.name)}</span></span>
                        <ArrowRight size={19} className="shrink-0 text-leaf" aria-hidden />
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </motion.section>
            );
          })}
        </Stagger>
        <p className="mt-10 text-center text-[13px] text-soft">HackX 2026 prototype. All people, schools, employers, awards and amounts are invented.</p>
      </main>
    </MotionConfig>
  );
}
