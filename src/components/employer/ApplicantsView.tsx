"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Download, EyeOff } from "lucide-react";
import { accountById } from "@/data/schools";
import { downloadFile } from "@/lib/download";
import { offerLetter } from "@/lib/offerLetter";
import { useState } from "react";
import { useApp } from "@/lib/store";
import type { Job, JobApplication } from "@/lib/types";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Segmented } from "../ui/Segmented";
import { JOB_STATUS } from "./status";
import { useEmployer } from "./useEmployer";

type Filter = "new" | "progress" | "decided";
const STEP: Record<JobApplication["status"], Filter> = { sent: "new", shortlisted: "progress", interview: "progress", hired: "decided", declined: "decided", withdrawn: "decided" };

export function ApplicantsView() {
  const { jobs, applications } = useEmployer();
  const [filter, setFilter] = useState<Filter>("new");
  const [jobId, setJobId] = useState("all");
  const mine = applications.filter((a) => jobId === "all" || a.jobId === jobId);
  const count = (f: Filter) => mine.filter((a) => STEP[a.status] === f).length;
  const rows = mine.filter((a) => STEP[a.status] === filter).sort((a, b) => b.at - a.at);
  return (
    <>
      <Heading title="Applicants">Each result comes from a school or board and has been checked. A person at your office makes every choice.</Heading>
      <p className="mt-4 flex items-center gap-2 text-[15px] text-soft"><EyeOff size={17} className="shrink-0" aria-hidden /> ID number, family income and support requests are never shown to employers.</p>
      <div className="mt-4 max-w-sm"><label htmlFor="job-filter" className="mb-2 block font-bold">Job</label><select id="job-filter" className="field" value={jobId} onChange={(e) => setJobId(e.target.value)}><option value="all">All jobs</option>{jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select></div>
      <div className="mt-2"><Segmented id="applicant-chip" kind="chips" label="Filter applicants" value={filter} onChange={setFilter} options={[{ value: "new", label: "New", count: count("new") }, { value: "progress", label: "In progress", count: count("progress") }, { value: "decided", label: "Decided", count: count("decided") }]} /></div>
      {rows.length === 0 && <p className="glass mt-2 rounded-[28px] p-6 text-soft">Nobody in this list.</p>}
      <ul className="mt-2 grid items-start gap-5 xl:grid-cols-2"><AnimatePresence mode="popLayout" initial={false}>{rows.map((a) => <Applicant key={a.id} item={a} job={jobs.find((j) => j.id === a.jobId)!} />)}</AnimatePresence></ul>
    </>
  );
}

function Applicant({ item: a, job: post }: { item: JobApplication; job: Job }) {
  const { state, dispatch } = useApp();
  const job = post.title;
  const [note, setNote] = useState("");
  const [when, setWhen] = useState("");
  const [where, setWhere] = useState(post.place);
  const me = state.account ? accountById(state.account) : undefined;
  const interviewNote = () => {
    const at = when ? new Date(when).toLocaleString("en-PK", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) : "";
    return [at && `Interview on ${at}${where.trim() ? ` at ${where.trim()}` : ""}.`, note.trim()].filter(Boolean).join(" ");
  };
  const last = a.events.at(-1)!;
  const set = (status: "shortlisted" | "interview" | "hired" | "declined") => { dispatch({ type: "application-set", id: a.id, status, note: status === "interview" ? interviewNote() : note, now: Date.now() }); setNote(""); };
  return (
    <motion.li layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60, scale: 0.94, transition: { duration: 0.2 } }} transition={SETTLE} className="glass rounded-[28px] p-5">
      <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-lg font-extrabold">{a.name}</h2><p className="text-[15px] text-soft">{a.classLabel}</p></div><Pill tone={JOB_STATUS[a.status].tone}>{a.status === "sent" ? "New" : JOB_STATUS[a.status].label}</Pill></div>
      {a.latestSchool && <p className="mt-1 text-[15px] text-soft">Now: {a.latestSchool}</p>}
      <p className="mt-2 text-[15px]">For <strong>{job}</strong></p>
      <dl className="mt-3 grid grid-cols-2 gap-3"><div><dt className="text-sm text-soft">School average</dt><dd className="text-xl font-extrabold">{a.average}%</dd></div><div><dt className="text-sm text-soft">Strong areas</dt><dd className="text-xl font-extrabold">{a.strengthsHidden ? "Not shared" : a.strengths.length}</dd></div></dl>
      {a.strengths.length > 0 && <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Strengths of ${a.name}`}>{a.strengths.map((s) => <li key={s} className="rounded-full bg-mint px-3 py-1 text-sm font-semibold text-leaf-deep">{s}</li>)}</ul>}
      <ul className="mt-3 grid gap-1.5">{a.records.map((r) => <li key={r} className="flex items-start gap-2 text-[15px]"><BadgeCheck size={17} className="mt-0.5 shrink-0 text-leaf" aria-hidden />{r}</li>)}</ul>
      {a.events.length > 1 && <p className="mt-3 text-sm text-soft">Last step: {last.text}</p>}
      {a.status === "hired" && me && <LiquidButton size="sm" tone="clear" className="mt-3" onClick={() => downloadFile(`offer-${a.name.toLowerCase().replace(/\W+/g, "-")}.html`, offerLetter(me.org ?? me.name, me.name, post, a, Date.now()), "text/html")}><Download size={15} aria-hidden /> Offer letter</LiquidButton>}
      {STEP[a.status] !== "decided" && (
        <>
          {a.status === "shortlisted" && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-bold">Interview day and time<input type="datetime-local" className="field" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
              <label className="grid gap-1 text-sm font-bold">Place<input className="field" value={where} maxLength={60} onChange={(e) => setWhere(e.target.value)} /></label>
            </div>
          )}
          <label htmlFor={`note-${a.id}`} className="mt-4 mb-2 block text-sm font-bold">Message to {a.name.split(" ")[0]} (optional)</label>
          <input id={`note-${a.id}`} className="field" maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example, the day and place to meet" />
          <div className="mt-4 flex flex-wrap gap-3">
            {a.status === "sent" && <LiquidButton size="sm" aria-label={`Shortlist ${a.name}`} onClick={() => set("shortlisted")}>Shortlist</LiquidButton>}
            {a.status === "shortlisted" && <LiquidButton size="sm" disabled={!when} aria-label={`Invite ${a.name} to an interview`} onClick={() => set("interview")}>Invite to interview</LiquidButton>}
            {a.status === "interview" && <LiquidButton size="sm" aria-label={`Offer the job to ${a.name}`} onClick={() => set("hired")}>Offer the job</LiquidButton>}
            <LiquidButton size="sm" tone="clear" aria-label={`Say no to ${a.name}`} onClick={() => set("declined")}>Say no</LiquidButton>
          </div>
        </>
      )}
    </motion.li>
  );
}
