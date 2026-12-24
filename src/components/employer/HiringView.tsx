"use client";

import { ShieldAlert } from "lucide-react";
import { formatAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";
import { Stat } from "../ui/Stat";
import { JOB_STATUS, POST_STATUS } from "./status";
import { useEmployer } from "./useEmployer";

export function HiringView() {
  const { dispatch } = useApp();
  const { employer, jobs, applications } = useEmployer();
  const now = useNow();
  const count = (status: string) => applications.filter((a) => a.status === status).length;
  const applicants = () => dispatch({ type: "view", view: "applicants" });
  const posts = () => dispatch({ type: "view", view: "posts" });
  return (
    <>
      <Heading title={employer.name}>{employer.kind}, {employer.area}. {employer.status === "verified" ? "Verified by the district office." : "Not verified."}</Heading>
      {employer.status !== "verified" && <p className="glass mt-5 flex items-center gap-3 rounded-[28px] p-5 font-semibold text-amber-ink"><ShieldAlert size={20} className="shrink-0" aria-hidden /> You can't post new jobs until a district officer verifies you.</p>}
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={jobs.filter((j) => j.status === "open").length} label="Open jobs" note={`${jobs.filter((j) => j.status === "review").length} waiting for approval`} onOpen={posts} />
        <Stat value={count("sent")} label="New applicants" note={count("sent") ? "Not answered yet" : "All answered"} onOpen={applicants} />
        <Stat value={count("shortlisted") + count("interview")} label="In progress" note="Shortlist and interviews" onOpen={applicants} />
        <Stat value={count("hired")} label="Jobs offered" onOpen={applicants} />
      </Stagger>
      <Stagger className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        <Glass>
          <h2 className="text-xl font-bold">Latest applicants</h2>
          {applications.length === 0 ? <p className="mt-2 text-soft">Nobody has applied yet.</p> : (
            <ul className="mt-1">{[...applications].sort((a, b) => b.at - a.at).slice(0, 5).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dbe5f0]/80 py-3 last:border-0"><span><span className="block font-bold">{a.name}</span><span className="block text-sm text-soft">{jobs.find((j) => j.id === a.jobId)?.title}. {formatAgo(a.at, now)}</span></span><Pill tone={JOB_STATUS[a.status].tone}>{JOB_STATUS[a.status].label}</Pill></li>
            ))}</ul>
          )}
          <LiquidButton className="mt-4 w-full" onClick={applicants}>Open applicants</LiquidButton>
        </Glass>
        <Glass>
          <h2 className="text-xl font-bold">Your jobs</h2>
          <ul className="mt-1">{jobs.map((j) => <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dbe5f0]/80 py-3 last:border-0"><span><span className="block font-bold">{j.title}</span><span className="block text-sm text-soft">{applications.filter((a) => a.jobId === j.id).length} applied</span></span><Pill tone={POST_STATUS[j.status].tone}>{POST_STATUS[j.status].label}</Pill></li>)}</ul>
          <LiquidButton tone="clear" className="mt-4 w-full" onClick={posts}>Post a job</LiquidButton>
        </Glass>
      </Stagger>
    </>
  );
}
