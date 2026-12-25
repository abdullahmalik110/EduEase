"use client";

import { PlaySquare, Trash2 } from "lucide-react";
import { useState } from "react";
import { accountById } from "@/data/schools";
import { formatAgo } from "@/lib/format";
import { addLecture, lectureScores, lectures, removeLecture, youTubeId, type LectureQuestion } from "@/lib/lectures";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { CourseSelect } from "./ClassesView";

/** A teacher shares a lesson: a note, and a YouTube link if they have one. Students see it under School, Lectures. */
export function LecturesForm() {
  const { state } = useApp();
  const school = schoolOf(state);
  const now = useNow();
  const all = lectures.use().filter((l) => l.school === school.id);
  const me = state.account ? accountById(state.account).name : "Teacher";
  const [courseId, setCourseId] = useState(school.courses[0]!.id);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const blank = () => ({ q: "", options: ["", "", ""], answer: 0 });
  const [qs, setQs] = useState<LectureQuestion[]>([]);
  const scores = lectureScores.use();
  const ready = qs.filter((q) => q.q.trim() && q.options.every((o) => o.trim()));
  const qsBad = qs.length > 0 && ready.length !== qs.length;
  const video = link.trim() ? youTubeId(link) : undefined;
  const linkBad = link.trim() !== "" && !video;
  const ok = title.trim().length > 2 && (note.trim() || video) && !linkBad && !qsBad;
  return (
    <>
      <Glass>
        <h2 className="flex items-center gap-2 text-xl font-bold"><PlaySquare size={20} className="text-leaf" aria-hidden /> Share a lecture</h2>
        <form className="mt-3 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (!ok) return; addLecture({ school: school.id, courseId, title: title.trim(), note: note.trim(), video, by: me, questions: ready.length ? ready.map((q) => ({ ...q, q: q.q.trim(), options: q.options.map((o) => o.trim()) })) : undefined }); setTitle(""); setNote(""); setLink(""); setQs([]); }}>
          <label className="font-semibold" htmlFor="lec-course">Subject</label>
          <CourseSelect id="lec-course" value={courseId} onChange={setCourseId} />
          <label className="font-semibold" htmlFor="lec-title">Title</label>
          <input id="lec-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example, Newton's laws in 10 minutes" dir="auto" />
          <label className="font-semibold" htmlFor="lec-link">YouTube link (optional)</label>
          <input id="lec-link" className="field" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/..." dir="ltr" />
          {linkBad && <p className="text-sm font-semibold text-rose-ink">Only a YouTube link can be shown as a video.</p>}
          <label className="font-semibold" htmlFor="lec-note">Notes for the class</label>
          <textarea id="lec-note" className="field min-h-28" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Key points, formulas or what to practise" dir="auto" />
          <p className="font-semibold">Quick check (optional)</p>
          {qs.map((q, i) => (
            <fieldset key={i} className="glass-inset grid gap-2 rounded-2xl p-3">
              <legend className="sr-only">Question {i + 1}</legend>
              <input className="field" aria-label={`Question ${i + 1}`} dir="auto" value={q.q} onChange={(e) => setQs(qs.map((x, k) => (k === i ? { ...x, q: e.target.value } : x)))} placeholder={`Question ${i + 1}`} />
              {q.options.map((o, j) => (
                <label key={j} className="flex items-center gap-2">
                  <input type="radio" name={`right-${i}`} checked={q.answer === j} onChange={() => setQs(qs.map((x, k) => (k === i ? { ...x, answer: j } : x)))} aria-label={`Option ${j + 1} is right`} className="size-5 accent-[var(--color-leaf)]" />
                  <input className="field" aria-label={`Question ${i + 1}, option ${j + 1}`} dir="auto" value={o} onChange={(e) => setQs(qs.map((x, k) => (k === i ? { ...x, options: x.options.map((y, m) => (m === j ? e.target.value : y)) } : x)))} placeholder={`Option ${j + 1}`} />
                </label>
              ))}
              <button type="button" className="justify-self-start text-sm font-semibold text-rose-ink" onClick={() => setQs(qs.filter((_, k) => k !== i))}>Remove question</button>
            </fieldset>
          ))}
          {qs.length < 3 && <button type="button" className="justify-self-start text-sm font-semibold text-leaf" onClick={() => setQs([...qs, blank()])}>+ Add a question</button>}
          {qsBad && <p className="text-sm text-soft">Fill in each question and all its options, and tick the right one.</p>}
          <LiquidButton type="submit" disabled={!ok}>Share with the class</LiquidButton>
        </form>
      </Glass>
      <Glass className="mt-5">
        <h2 className="text-xl font-bold">Shared lectures</h2>
        <ul className="mt-2">
          {all.map((l) => (
            <li key={l.id} className="flex items-start justify-between gap-3 border-b border-[#dbe5f0]/80 py-3 last:border-0">
              <div><p className="font-bold" dir="auto">{l.title}</p><p className="text-sm text-soft">{school.courses.find((c) => c.id === l.courseId)?.subject} · {l.by} · {formatAgo(l.at, now)}{l.video ? " · video" : ""}</p>{l.questions?.length ? <p className="text-sm">{(() => { const s = Object.entries(scores[l.id] ?? {}); return s.length ? `Quick check: ${s.map(([pid, v]) => `${school.roster.find((p) => p.id === pid)?.name.split(" ")[0] ?? pid} ${v.got}/${v.of}`).join(", ")}` : "Quick check: nobody has answered yet"; })()}</p> : null}</div>
              {l.by === me && <button type="button" aria-label={`Remove ${l.title}`} onClick={() => removeLecture(l.id)} className="grid size-9 place-items-center rounded-full text-soft hover:text-rose-ink"><Trash2 size={16} aria-hidden /></button>}
            </li>
          ))}
          {all.length === 0 && <li className="text-soft">None yet.</li>}
        </ul>
      </Glass>
    </>
  );
}
