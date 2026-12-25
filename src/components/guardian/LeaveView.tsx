"use client";

import { FileText, Paperclip, X } from "lucide-react";
import { useState } from "react";
import { accountById } from "@/data/schools";
import { addLeave, dayOf, family, FILE_TYPES, leaveStage, MAX_FILE, MAX_FILES, type LeaveFile } from "@/lib/family";
import { formatAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";

const readFile = (f: File) => new Promise<string>((ok, fail) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => fail(r.error); r.readAsDataURL(f); });

/** A parent asks for leave and attaches a report. The teacher checks it, calls to confirm, then decides. */
export function LeaveView() {
  const { state, student } = useApp();
  const now = useNow();
  const me = state.account ? accountById(state.account).name : student.guardian.name;
  const mine = family.use().leaves.filter((l) => l.studentId === student.id);
  const today = dayOf(now);
  const [first, setFirst] = useState(today);
  const [last, setLast] = useState(today);
  const [reason, setReason] = useState("");
  const [files, setFiles] = useState<LeaveFile[]>([]);
  const [error, setError] = useState("");
  async function attach(list: FileList | null) {
    setError("");
    for (const f of Array.from(list ?? [])) {
      if (files.length >= MAX_FILES) return setError(`Up to ${MAX_FILES} files.`);
      if (!FILE_TYPES.includes(f.type)) return setError("Attach a photo (JPG or PNG) or a PDF.");
      if (f.size > MAX_FILE) return setError("Each file can be up to 900 KB. A phone photo of the report at a smaller size works.");
      const data = await readFile(f);
      setFiles((fs) => [...fs, { name: f.name, type: f.type, size: f.size, data }]);
    }
  }
  function submit() {
    if (reason.trim().length < 5 || last < first) return;
    if (!addLeave({ studentId: student.id, school: student.schoolId, from: me, reason: reason.trim(), first, last, files })) return setError("This browser could not keep the files. Try smaller ones.");
    setReason(""); setFiles([]); setError("");
  }
  return (
    <>
      <Heading title="Leave">Ask for leave and attach a report. The teacher checks the report and calls you to confirm before approving it.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <Glass>
          <h2 className="text-xl font-bold">Ask for leave</h2>
          <form className="mt-3 grid gap-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 font-semibold">From<input type="date" className="field" value={first} onChange={(e) => setFirst(e.target.value)} /></label>
              <label className="grid gap-1 font-semibold">To<input type="date" className="field" value={last} min={first} onChange={(e) => setLast(e.target.value)} /></label>
            </div>
            <label htmlFor="leave-reason" className="font-semibold">Reason</label>
            <textarea id="leave-reason" className="field min-h-24" dir="auto" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example, fever; the doctor asked for two days of rest" />
            <label className="liquid-clear flex cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-3 font-semibold"><Paperclip size={17} aria-hidden /> Attach a report or certificate<input type="file" accept={FILE_TYPES.join(",")} multiple className="sr-only" onChange={(e) => { void attach(e.target.files); e.target.value = ""; }} /></label>
            {files.map((f) => <p key={f.name} className="flex items-center justify-between gap-2 rounded-2xl bg-mint/60 px-3 py-2 text-sm"><span className="flex items-center gap-2"><FileText size={15} aria-hidden />{f.name} · {Math.round(f.size / 1024)} KB</span><button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((x) => x !== f))}><X size={15} aria-hidden /></button></p>)}
            {error && <p className="text-sm font-semibold text-rose-ink">{error}</p>}
            {last < first && <p className="text-sm font-semibold text-rose-ink">The last day is before the first.</p>}
            <LiquidButton type="submit" disabled={reason.trim().length < 5 || last < first}>Send the request</LiquidButton>
          </form>
        </Glass>
        <div className="grid gap-4">
          {mine.length === 0 && <p className="glass rounded-[28px] p-6 text-soft">No leave requests yet.</p>}
          {mine.map((l) => (
            <Glass key={l.id}>
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{l.first === l.last ? l.first : `${l.first} to ${l.last}`}</p><Pill tone={l.decision?.approved === false || l.call?.confirmed === false || l.report?.ok === false ? "rose" : "plain"}>{leaveStage(l)}</Pill></div>
              <p className="mt-1 text-[15px]" dir="auto">{l.reason}</p>
              <ol className="mt-3 grid gap-1 text-sm">
                <li>1. Sent {formatAgo(l.at, now)}{l.files.length ? `, with ${l.files.length} ${l.files.length === 1 ? "file" : "files"}` : ", no report attached"}</li>
                <li className={l.report || !l.files.length ? "" : "text-soft"}>2. {l.files.length === 0 ? "No report to check" : l.report ? `Report ${l.report.ok ? "checked" : "doubted"} by ${l.report.by}` : "Teacher checks the report"}</li>
                <li className={l.call ? "" : "text-soft"}>3. {l.call ? `${l.call.by} called you: ${l.call.confirmed ? "you confirmed" : "not confirmed"}` : "Teacher calls you to confirm"}</li>
                <li className={l.decision ? "" : "text-soft"}>4. {l.decision ? `${l.decision.approved ? "Approved" : "Refused"} by ${l.decision.by}${l.decision.note ? `: ${l.decision.note}` : ""}` : "Teacher decides"}</li>
              </ol>
            </Glass>
          ))}
        </div>
      </Stagger>
    </>
  );
}
