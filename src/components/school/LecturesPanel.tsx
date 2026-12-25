"use client";

import { PlaySquare } from "lucide-react";
import { useState } from "react";
import { formatAgo } from "@/lib/format";
import { lectures } from "@/lib/lectures";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { Segmented } from "../ui/Segmented";
import { LectureQuiz } from "./LectureQuiz";

/** Lessons the student's teachers shared, newest first, with the video where there is one. */
export function LecturesPanel() {
  const { state } = useApp();
  const school = schoolOf(state);
  const now = useNow();
  const all = lectures.use().filter((l) => l.school === school.id);
  const [subject, setSubject] = useState("all");
  const shown = subject === "all" ? all : all.filter((l) => l.courseId === subject);
  const used = school.courses.filter((c) => all.some((l) => l.courseId === c.id));
  return (
    <>
      {used.length > 1 && <Segmented id="lecture-subject" kind="chips" label="Subject" value={subject} onChange={setSubject} options={[{ value: "all", label: "All", count: all.length }, ...used.map((c) => ({ value: c.id, label: c.subject }))]} />}
      {shown.length === 0 && <p className="glass mt-3 rounded-[28px] p-6 text-soft">Your teachers have not shared a lecture yet.</p>}
      <Stagger className="mt-3 grid items-start gap-5 lg:grid-cols-2">
        {shown.map((l) => (
          <Glass key={l.id} className="overflow-hidden p-0!">
            {l.video && <div className="aspect-video w-full bg-black"><iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${l.video}`} title={l.title} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen /></div>}
            <div className="p-5">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-leaf"><PlaySquare size={15} aria-hidden />{school.courses.find((c) => c.id === l.courseId)?.subject}</p>
              <h3 className="mt-1 text-lg font-extrabold" dir="auto">{l.title}</h3>
              <p className="text-sm text-soft">{l.by} · {formatAgo(l.at, now)}</p>
              {l.note && <p className="mt-3 text-[15px] whitespace-pre-line" dir="auto">{l.note}</p>}
              <LectureQuiz lecture={l} />
            </div>
          </Glass>
        ))}
      </Stagger>
    </>
  );
}
