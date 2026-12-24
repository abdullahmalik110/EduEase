"use client";

import { Briefcase, Clock, MapPin, ShieldCheck, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { formatDate, formatPkr } from "@/lib/format";
import { jobBlock } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { JOB_STATUS } from "../employer/status";
import { Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { rise } from "../ui/motion";
import { Pill } from "../ui/Pill";

export function JobsPanel() {
  const { state, student, myJobs, apply, dispatch } = useApp();
  const now = Date.now();
  const jobs = state.jobs.filter((j) => (j.status === "open" && j.closesAt > now) || myJobs.some((a) => a.jobId === j.id));
  return (
    <>
      <p className="max-w-2xl text-lg text-soft">A government officer checks each employer and each job first. Work opens at 18. An employer sees your name and Verified CV, never your ID number, income or support requests.</p>
      {jobs.length === 0 && <p className="glass mt-5 rounded-[28px] p-6 text-soft">No jobs are open right now.</p>}
      <Stagger className="mt-5 grid gap-5 md:grid-cols-2">
        {jobs.map((j) => {
          const mine = myJobs.find((a) => a.jobId === j.id);
          const block = jobBlock(student, j, now, state.marks);
          const last = mine?.events.at(-1);
          return (
            <motion.article key={j.id} variants={rise} className="glass flex flex-col rounded-[28px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-soft"><Briefcase size={17} aria-hidden /> {state.employers[j.employerId].name}</span>
                {mine ? <Pill tone={JOB_STATUS[mine.status].tone}>{JOB_STATUS[mine.status].label}</Pill> : <Pill tone="sky"><ShieldCheck size={14} aria-hidden /> Checked</Pill>}
              </div>
              <h2 className="mt-3 text-xl font-extrabold">{j.title}</h2>
              <p className="mt-1 text-lg font-bold text-leaf">{formatPkr(j.pay)} a month</p>
              <p className="mt-2 flex items-center gap-2 text-[15px] text-soft"><MapPin size={16} aria-hidden /> {j.place}</p>
              <p className="flex items-center gap-2 text-[15px] text-soft"><Clock size={16} aria-hidden /> {j.hours}</p>
              <p className="mt-3 text-[15px]">{j.summary}</p>
              {last && mine!.events.length > 1 && <p className="mt-3 rounded-2xl bg-mint/60 px-4 py-3 text-[15px]"><strong>{last.actor}:</strong> {last.text}</p>}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                <span className="text-sm text-soft">Closes {formatDate(j.closesAt)}</span>
                {mine ? (mine.status === "hired" || mine.status === "declined" ? null : <button type="button" data-mood="caring" onClick={() => dispatch({ type: "application-withdraw", id: mine.id, now: Date.now() })} className="min-h-11 text-sm font-bold text-rose-ink underline-offset-4 hover:underline">Withdraw</button>)
                  : block ? <Pill>{block}</Pill>
                  : <LiquidButton data-mood="excited" size="sm" aria-label={`Apply for ${j.title}`} onClick={() => apply(j.id)}><Zap size={15} fill="currentColor" aria-hidden /> Apply with my CV</LiquidButton>}
              </div>
            </motion.article>
          );
        })}
      </Stagger>
    </>
  );
}
