"use client";

import { Building2, Check } from "lucide-react";
import { formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { Employer, Job } from "@/lib/types";
import { POST_STATUS } from "../employer/status";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill, type PillTone } from "../ui/Pill";

const EMPLOYER: Record<Employer["status"], { label: string; tone: PillTone }> = {
  review: { label: "To check", tone: "amber" }, verified: { label: "Verified", tone: "leaf" }, refused: { label: "Refused", tone: "rose" },
};

export function JobsDeskView() {
  const { state, dispatch } = useApp();
  const order: Record<Job["status"], number> = { review: 0, open: 1, refused: 2, closed: 3 };
  const jobs = [...state.jobs].sort((a, b) => order[a.status] - order[b.status] || b.at - a.at);
  return (
    <>
      <Heading title="Jobs and employers">Students see a job only after you verify the employer and approve the job.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 xl:grid-cols-12">
        <Glass className="xl:col-span-7">
          <h2 className="text-xl font-bold">Jobs</h2>
          <ul>
            {jobs.map((j) => {
              const employer = state.employers[j.employerId];
              return (
                <li key={j.id} className="border-b border-[#dbe5f0]/80 py-4 last:border-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-lg font-extrabold">{j.title}</p><Pill tone={POST_STATUS[j.status].tone}>{POST_STATUS[j.status].label}</Pill></div>
                  <p className="text-[15px] text-soft">{employer.name}. {j.place}. {j.hours}. {formatPkr(j.pay)} a month.</p>
                  <p className="mt-1.5 text-[15px]">{j.summary}</p>
                  {j.status === "review" && employer.status !== "verified" && <p className="mt-2 text-sm font-semibold text-amber-ink">Verify {employer.name} first.</p>}
                  {j.status !== "closed" && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {j.status !== "open" && <LiquidButton size="sm" disabled={employer.status !== "verified"} aria-label={`Approve the job ${j.title}`} onClick={() => dispatch({ type: "job-decide", id: j.id, open: true })}><Check size={16} strokeWidth={3} aria-hidden /> Approve</LiquidButton>}
                      {j.status !== "refused" && <LiquidButton size="sm" tone="clear" aria-label={`Take down the job ${j.title}`} onClick={() => dispatch({ type: "job-decide", id: j.id, open: false })}>{j.status === "open" ? "Take down" : "Refuse"}</LiquidButton>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Glass>
        <Glass className="xl:col-span-5">
          <h2 className="text-xl font-bold">Employers</h2>
          <ul>
            {Object.values(state.employers).map((e) => (
              <li key={e.id} className="border-b border-[#dbe5f0]/80 py-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 font-bold"><Building2 size={17} className="text-leaf" aria-hidden />{e.name}</p><Pill tone={EMPLOYER[e.status].tone}>{EMPLOYER[e.status].label}</Pill></div>
                <p className="mt-1 text-[15px] text-soft">{e.kind}, {e.area}</p>
                <p className="text-[15px]">Proof: {e.proof}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {e.status !== "verified" && <LiquidButton size="sm" aria-label={`Verify ${e.name}`} onClick={() => dispatch({ type: "employer-set", id: e.id, status: "verified" })}>Verify</LiquidButton>}
                  {e.status !== "refused" && <LiquidButton size="sm" tone="clear" aria-label={`Refuse ${e.name}`} onClick={() => dispatch({ type: "employer-set", id: e.id, status: "refused" })}>{e.status === "verified" ? "Remove approval" : "Refuse"}</LiquidButton>}
                </div>
              </li>
            ))}
          </ul>
        </Glass>
      </Stagger>
    </>
  );
}
