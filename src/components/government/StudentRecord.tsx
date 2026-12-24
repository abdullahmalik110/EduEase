"use client";

import { BadgeCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BOARD_CLASSES, boardPoints } from "@/data/rewards";
import { formatDate, formatNumber, formatPkr } from "@/lib/format";
import { averageMark, isStudent } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { AccountId, School, Student } from "@/lib/types";
import { STATUS } from "../passport/SupportStatus";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";

const REASONS = ["Deciding on a support request", "Checking a complaint", "Checking a mark or record", "Adding a board result", "Child safety"];

export function StudentRecord({ personId, school }: { personId: string; school: School }) {
  const { state, dispatch } = useApp();
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState(false);
  const name = useRef<HTMLHeadingElement>(null);
  // The form is gone, so focus moves to what replaced it.
  useEffect(() => { if (open) name.current?.focus({ preventScroll: true }); }, [open]);
  if (!open) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); dispatch({ type: "access", personId, reason, now: Date.now() }); setOpen(true); }}>
        <fieldset>
          <legend className="text-lg font-bold">Why do you need this record?</legend>
          <div className="mt-3 grid gap-2.5">
            {REASONS.map((r) => <label key={r} className="glass-inset flex min-h-14 cursor-pointer items-center gap-3 rounded-3xl px-4 font-semibold has-checked:bg-mint"><input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="size-5 accent-leaf" />{r}</label>)}
          </div>
        </fieldset>
        <p className="mt-4 text-[15px] text-soft">Your office, this reason and the time are written to the log. The student can read it.</p>
        <LiquidButton type="submit" size="lg" className="mt-4 w-full" disabled={!reason}>Open and log</LiquidButton>
      </form>
    );
  }
  const person = school.roster.find((p) => p.id === personId)!;
  const passport = isStudent(personId as AccountId) ? state.students[personId as keyof typeof state.students] : undefined;
  const cases = state.cases.filter((c) => c.studentId === personId);
  return (
    <Stagger className="grid gap-5">
      <Glass>
        <h3 ref={name} tabIndex={-1} className="text-2xl font-extrabold outline-none">{person.name}</h3>
        <p className="text-soft">{school.className}, {school.name}</p>
        {passport && <p className="mt-3 text-[15px]">Attendance {passport.attendance}%. Family income {formatPkr(passport.incomeMonthly)} a month.</p>}
      </Glass>
      <Glass>
        <h3 className="text-lg font-bold">Marks this session</h3>
        <ul className="mt-3 grid gap-3.5">{school.courses.map((c) => { const mark = averageMark(state.marks, personId, c.id) ?? 0; return <li key={c.id}><p className="mb-1.5 flex justify-between text-[15px] font-semibold">{c.subject}<span className="tabular-nums">{mark}%</span></p><Bar value={mark / 100} label={c.subject} /></li>; })}</ul>
      </Glass>
      {passport ? (
        <>
          <Glass>
            <h3 className="text-lg font-bold">Signed records</h3>
            <ul className="mt-1">{passport.records.map((r) => <li key={r.id} className="flex gap-3 border-b border-[#dbe5f0]/80 py-3 last:border-0"><BadgeCheck size={19} className="mt-0.5 shrink-0 text-leaf" aria-hidden /><span><span className="block font-semibold">{r.title}</span><span className="text-sm text-soft">{r.result}. {r.issuer}, {formatDate(r.issuedAt)}</span></span></li>)}</ul>
          </Glass>
          <Glass>
            <BoardResult student={passport} />
          </Glass>
          <Glass>
            <h3 className="text-lg font-bold">Support</h3>
            {cases.length === 0 ? <p className="mt-1 text-soft">No requests.</p> : <ul className="mt-1">{cases.map((c) => <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dbe5f0]/80 py-3 last:border-0"><span className="font-semibold">{c.programmeTitle}</span><Pill tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Pill></li>)}</ul>}
            <p className="mt-3 text-sm text-soft">A private reason stays sealed here. Open it from the request itself.</p>
          </Glass>
        </>
      ) : <p className="px-2 text-soft">This student has no EduEase passport yet, so only school marks are shown.</p>}
    </Stagger>
  );
}

function BoardResult({ student }: { student: Student }) {
  const { state, dispatch } = useApp();
  const left = BOARD_CLASSES.filter((c) => c <= student.classLevel && !student.ledger.some((e) => e.id === `B-${c}`));
  const [level, setLevel] = useState<number | undefined>(left[0]);
  const [text, setText] = useState("");
  const current = left.find((c) => c === level) ?? left[0];
  const percent = Number(text);
  const valid = text.trim() !== "" && percent >= 0 && percent <= 100;
  return (
    <>
      <h3 className="text-lg font-bold">Board result</h3>
      {current === undefined ? <p className="mt-1 text-soft">Every board result so far has been added.</p> : (
        <form className="mt-3 grid gap-4" onSubmit={(e) => { e.preventDefault(); if (!valid) return; dispatch({ type: "board-result", personId: student.id, level: current, percent, now: Date.now() }); setText(""); }}>
          <p className="text-soft">Add it only after checking the board&apos;s own result list. Each class counts once.</p>
          <div className="grid grid-cols-2 gap-4">
            <div><label htmlFor="br-class" className="mb-2 block font-bold">Class</label><select id="br-class" className="field" value={current} onChange={(e) => setLevel(Number(e.target.value))}>{left.map((c) => <option key={c} value={c}>Class {c}</option>)}</select></div>
            <div><label htmlFor="br-percent" className="mb-2 block font-bold">Marks, %</label><input id="br-percent" className="field" inputMode="decimal" value={text} aria-invalid={text !== "" && !valid} onChange={(e) => setText(e.target.value)} /></div>
          </div>
          <LiquidButton type="submit" disabled={!valid}>{valid ? `Give ${formatNumber(boardPoints(state.boardBands, percent))} points` : "Give points"}</LiquidButton>
        </form>
      )}
    </>
  );
}
