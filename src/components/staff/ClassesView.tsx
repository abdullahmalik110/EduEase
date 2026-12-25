"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookCheck, CalendarCheck, Gift, Megaphone, NotebookPen, PencilRuler, PlaySquare } from "lucide-react";
import { useState, type FormEvent } from "react";
import { averageMark, schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { Presence } from "@/lib/types";
import { Glass, Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { Segmented } from "../ui/Segmented";
import { RewardsPanel } from "./RewardsPanel";
import { UnitsForm } from "./UnitsForm";
import { LecturesForm } from "./LecturesForm";
import { dayOf, family, onLeave } from "@/lib/family";

type Tab = "marks" | "register" | "units" | "homework" | "lectures" | "notice" | "rewards";

export function ClassesView() {
  const { state } = useApp();
  const school = schoolOf(state);
  const [tab, setTab] = useState<Tab>("marks");
  return (
    <>
      <h1 className="text-[32px] leading-tight font-extrabold sm:text-4xl">{school.className}</h1>
      <p className="mt-1 text-lg text-soft">What you publish here reaches the student at once.</p>
      <div className="mt-5"><Segmented id="class-tab" label="Class tools" value={tab} onChange={setTab} options={[
        { value: "marks", label: "Marks", icon: <PencilRuler size={16} /> }, { value: "register", label: "Register", icon: <CalendarCheck size={16} /> },
        { value: "units", label: "Units", icon: <BookCheck size={16} /> },
        { value: "homework", label: "Homework", icon: <NotebookPen size={16} /> }, { value: "lectures", label: "Lectures", icon: <PlaySquare size={16} /> }, { value: "notice", label: "Notices", icon: <Megaphone size={16} /> }, { value: "rewards", label: "Rewards", icon: <Gift size={16} /> }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: SETTLE }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-6 max-w-3xl">
          <Stagger>{tab === "marks" ? <MarksForm /> : tab === "register" ? <Register /> : tab === "units" ? <UnitsForm /> : tab === "rewards" ? <RewardsPanel /> : tab === "homework" ? <HomeworkForm /> : tab === "lectures" ? <LecturesForm /> : <NoticeForm />}</Stagger>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

export function CourseSelect({ id, value, onChange }: { id: string; value: string; onChange: (id: string) => void }) {
  const { state } = useApp();
  return <div><label htmlFor={id} className="mb-2 block font-bold">Course</label><select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field">{schoolOf(state).courses.map((c) => <option key={c.id} value={c.id}>{c.subject}, {c.teacher.name}</option>)}</select></div>;
}

function MarksForm() {
  const { state, dispatch } = useApp();
  const school = schoolOf(state);
  const [courseId, setCourseId] = useState(school.courses[0]!.id);
  const [title, setTitle] = useState("December test");
  const [total, setTotal] = useState("25");
  const [got, setGot] = useState<Record<string, string>>({});
  const of = Number(total);
  const entered = Object.entries(got).filter(([, v]) => v.trim() !== "").map(([personId, v]) => ({ personId, got: Number(v) }));
  const wrong = (v: string | undefined) => !!v?.trim() && !(Number(v) >= 0 && Number(v) <= of);
  const ready = entered.length > 0 && !!title.trim() && of > 0 && !Object.values(got).some(wrong);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    dispatch({ type: "marks-add", courseId, title: title.trim(), of, marks: entered, now: Date.now() });
    setGot({});
  }
  return (
    <Glass>
      <form onSubmit={submit} className="grid gap-5">
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1.2fr_0.6fr]">
          <CourseSelect id="marks-course" value={courseId} onChange={setCourseId} />
          <div><label htmlFor="marks-title" className="mb-2 block font-bold">Test name</label><input id="marks-title" className="field" value={title} maxLength={30} onChange={(e) => setTitle(e.target.value)} /></div>
          <div><label htmlFor="marks-total" className="mb-2 block font-bold">Out of</label><input id="marks-total" className="field" inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value)} /></div>
        </div>
        <ul>
          {school.roster.map((p) => {
            const average = averageMark(state.marks, p.id, courseId);
            const bad = wrong(got[p.id]);
            return (
              <li key={p.id} className="flex items-center gap-4 border-b border-[#dbe5f0]/80 py-2.5">
                <label htmlFor={`mark-${p.id}`} className="min-w-0 flex-1"><span className="block font-semibold">{p.name}</span><span className="text-sm text-soft">{bad ? <span className="font-semibold text-rose-ink">Must be 0 to {of || "the total"}</span> : `Average ${average ?? 0}%`}</span></label>
                <input id={`mark-${p.id}`} inputMode="decimal" aria-invalid={bad} value={got[p.id] ?? ""} onChange={(e) => setGot({ ...got, [p.id]: e.target.value })} className="field w-24! text-center font-bold" placeholder="–" />
              </li>
            );
          })}
        </ul>
        <LiquidButton type="submit" size="lg" disabled={!ready}>Publish marks</LiquidButton>
      </form>
    </Glass>
  );
}

function Register() {
  const { state, dispatch } = useApp();
  const school = schoolOf(state);
  const [entries, setEntries] = useState<Record<string, Presence>>(() => Object.fromEntries(school.roster.map((p) => [p.id, state.register[p.id] ?? "present"])));
  const { leaves } = family.use();
  const today = dayOf(Date.now());
  return (
    <Glass>
      <h2 className="text-xl font-bold">Today's register</h2>
      <ul className="mt-2">
        {school.roster.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 border-b border-[#dbe5f0]/80 py-2">
            <span className="font-semibold">{p.name}{onLeave(leaves, p.id, today) && <span className="ml-2 rounded-full bg-mint px-2 py-0.5 text-xs font-bold text-leaf-deep">On approved leave</span>}</span>
            <Segmented id={`register-${p.id}`} kind="chips" label={`Attendance for ${p.name}`} value={entries[p.id]!} onChange={(v) => setEntries({ ...entries, [p.id]: v })} options={[{ value: "present", label: "Present" }, { value: "late", label: "Late" }, { value: "absent", label: "Absent" }]} />
          </li>
        ))}
      </ul>
      <LiquidButton size="lg" className="mt-5 w-full" onClick={() => dispatch({ type: "register", entries, now: Date.now() })}>Save register</LiquidButton>
    </Glass>
  );
}

function HomeworkForm() {
  const { state, dispatch } = useApp();
  const [courseId, setCourseId] = useState(schoolOf(state).courses[0]!.id);
  const [title, setTitle] = useState("");
  const [days, setDays] = useState("2");
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    dispatch({ type: "homework-add", courseId, title: title.trim(), days: Number(days), now: Date.now() });
    setTitle("");
  }
  return (
    <Glass>
      <form onSubmit={submit} className="grid gap-5">
        <CourseSelect id="hw-course" value={courseId} onChange={setCourseId} />
        <div><label htmlFor="hw-title" className="mb-2 block font-bold">What should they do?</label><input id="hw-title" className="field" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example, exercise 7.3, questions 1 to 4" /></div>
        <div><p className="font-bold">Due</p><Segmented id="hw-days" kind="chips" label="Due" value={days} onChange={setDays} options={[{ value: "1", label: "Tomorrow" }, { value: "2", label: "In 2 days" }, { value: "7", label: "In a week" }]} /></div>
        <LiquidButton type="submit" size="lg" disabled={!title.trim()}>Set homework</LiquidButton>
      </form>
    </Glass>
  );
}

function NoticeForm() {
  const { dispatch } = useApp();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    dispatch({ type: "notice-add", title: title.trim(), body: body.trim(), now: Date.now() });
    setTitle("");
    setBody("");
  }
  return (
    <Glass>
      <form onSubmit={submit} className="grid gap-5">
        <div><label htmlFor="nt-title" className="mb-2 block font-bold">Title</label><input id="nt-title" className="field" maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div><label htmlFor="nt-body" className="mb-2 block font-bold">Message</label><textarea id="nt-body" rows={3} maxLength={300} className="field resize-none" value={body} onChange={(e) => setBody(e.target.value)} /></div>
        <LiquidButton type="submit" size="lg" disabled={!title.trim() || !body.trim()}>Post notice</LiquidButton>
      </form>
    </Glass>
  );
}
