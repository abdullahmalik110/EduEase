"use client";

import { useState, type FormEvent } from "react";
import { MIN_JOB_AGE } from "@/data/jobs";
import { formatDate, formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import { STRENGTH_AREAS, STRENGTHS } from "@/lib/strengths";
import type { StrengthArea } from "@/lib/types";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";
import { POST_STATUS } from "./status";
import { useEmployer } from "./useEmployer";

const EMPTY = { title: "", place: "", pay: "", hours: "", summary: "", minClass: "12", strength: "", days: "14" };

export function PostsView() {
  const { dispatch } = useApp();
  const { jobs, applications } = useEmployer();
  return (
    <>
      <Heading title="My jobs">A district officer checks each new job before students see it.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 xl:grid-cols-2">
        <NewJob />
        <Glass>
          <h2 className="text-xl font-bold">Posted</h2>
          <ul>
            {jobs.map((j) => (
              <li key={j.id} className="border-b border-[#dbe5f0]/80 py-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-lg font-extrabold">{j.title}</p><Pill tone={POST_STATUS[j.status].tone}>{POST_STATUS[j.status].label}</Pill></div>
                <p className="text-[15px] text-soft">{j.place}. {j.hours}. {formatPkr(j.pay)} a month.</p>
                <p className="text-[15px] text-soft">{applications.filter((a) => a.jobId === j.id).length} applied. Closes {formatDate(j.closesAt)}.</p>
                {(j.status === "open" || j.status === "review") && <LiquidButton size="sm" tone="clear" className="mt-3" aria-label={`Close the job ${j.title}`} onClick={() => dispatch({ type: "job-close", id: j.id })}>Close this job</LiquidButton>}
              </li>
            ))}
          </ul>
        </Glass>
      </Stagger>
    </>
  );
}

function NewJob() {
  const { dispatch } = useApp();
  const { employer } = useEmployer();
  const [form, setForm] = useState(EMPTY);
  const pay = Number(form.pay);
  const ready = employer.status === "verified" && !!form.title.trim() && !!form.place.trim() && !!form.hours.trim() && !!form.summary.trim() && Number.isInteger(pay) && pay > 0;
  const text = (key: "title" | "place" | "hours", label: string, hint: string, max = 50) => (
    <div><label htmlFor={`jb-${key}`} className="mb-2 block font-bold">{label}</label><input id={`jb-${key}`} className="field" maxLength={max} value={form[key]} placeholder={hint} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></div>
  );
  const pick = (key: "minClass" | "strength" | "days", label: string, options: [string, string][]) => (
    <div><label htmlFor={`jb-${key}`} className="mb-2 block font-bold">{label}</label><select id={`jb-${key}`} className="field" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
  );
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    dispatch({ type: "job-post", days: Number(form.days), now: Date.now(), job: { title: form.title.trim(), place: form.place.trim(), hours: form.hours.trim(), summary: form.summary.trim(), pay, minClass: Number(form.minClass), strength: (form.strength || undefined) as StrengthArea | undefined } });
    setForm(EMPTY);
  }
  return (
    <Glass>
      <form onSubmit={submit} className="grid gap-5">
        <div><h2 className="text-xl font-bold">Post a job</h2><p className="text-soft">Open to people aged {MIN_JOB_AGE} or above only.</p></div>
        {text("title", "Job title", "For example, Shop assistant")}
        <div className="grid gap-5 sm:grid-cols-2">
          {text("place", "Place", "For example, Model Town")}
          {text("hours", "Hours", "For example, 20 hours a week")}
          <div><label htmlFor="jb-pay" className="mb-2 block font-bold">Pay in rupees a month</label><input id="jb-pay" className="field" inputMode="numeric" value={form.pay} aria-invalid={form.pay !== "" && !(pay > 0)} onChange={(e) => setForm({ ...form, pay: e.target.value })} /></div>
          {pick("minClass", "Education needed", [["10", "Class 10"], ["12", "Class 12"]])}
          {pick("strength", "Strength needed", [["", "None"], ...STRENGTH_AREAS.map((a): [string, string] => [a, STRENGTHS[a].label])])}
          {pick("days", "Open for", [["7", "One week"], ["14", "Two weeks"], ["30", "One month"]])}
        </div>
        <div><label htmlFor="jb-summary" className="mb-2 block font-bold">What will they do?</label><textarea id="jb-summary" rows={3} maxLength={240} className="field resize-none" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
        <LiquidButton type="submit" size="lg" disabled={!ready}>Send for approval</LiquidButton>
      </form>
    </Glass>
  );
}
