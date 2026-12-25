"use client";

import { PlaySquare, Trash2 } from "lucide-react";
import { useState } from "react";
import { accountById } from "@/data/schools";
import { formatAgo } from "@/lib/format";
import { addLecture, lectures, removeLecture, youTubeId } from "@/lib/lectures";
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
  const video = link.trim() ? youTubeId(link) : undefined;
  const linkBad = link.trim() !== "" && !video;
  const ok = title.trim().length > 2 && (note.trim() || video) && !linkBad;
  return (
    <>
      <Glass>
        <h2 className="flex items-center gap-2 text-xl font-bold"><PlaySquare size={20} className="text-leaf" aria-hidden /> Share a lecture</h2>
        <form className="mt-3 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (!ok) return; addLecture({ school: school.id, courseId, title: title.trim(), note: note.trim(), video, by: me }); setTitle(""); setNote(""); setLink(""); }}>
          <label className="font-semibold" htmlFor="lec-course">Subject</label>
          <CourseSelect id="lec-course" value={courseId} onChange={setCourseId} />
          <label className="font-semibold" htmlFor="lec-title">Title</label>
          <input id="lec-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example, Newton's laws in 10 minutes" dir="auto" />
          <label className="font-semibold" htmlFor="lec-link">YouTube link (optional)</label>
          <input id="lec-link" className="field" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/..." dir="ltr" />
          {linkBad && <p className="text-sm font-semibold text-rose-ink">Only a YouTube link can be shown as a video.</p>}
          <label className="font-semibold" htmlFor="lec-note">Notes for the class</label>
          <textarea id="lec-note" className="field min-h-28" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Key points, formulas or what to practise" dir="auto" />
          <LiquidButton type="submit" disabled={!ok}>Share with the class</LiquidButton>
        </form>
      </Glass>
      <Glass className="mt-5">
        <h2 className="text-xl font-bold">Shared lectures</h2>
        <ul className="mt-2">
          {all.map((l) => (
            <li key={l.id} className="flex items-start justify-between gap-3 border-b border-[#dbe5f0]/80 py-3 last:border-0">
              <div><p className="font-bold" dir="auto">{l.title}</p><p className="text-sm text-soft">{school.courses.find((c) => c.id === l.courseId)?.subject} · {l.by} · {formatAgo(l.at, now)}{l.video ? " · video" : ""}</p></div>
              {l.by === me && <button type="button" aria-label={`Remove ${l.title}`} onClick={() => removeLecture(l.id)} className="grid size-9 place-items-center rounded-full text-soft hover:text-rose-ink"><Trash2 size={16} aria-hidden /></button>}
            </li>
          ))}
          {all.length === 0 && <li className="text-soft">None yet.</li>}
        </ul>
      </Glass>
    </>
  );
}
