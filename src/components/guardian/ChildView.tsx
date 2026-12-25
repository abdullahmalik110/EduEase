"use client";

import { BellRing, BookOpen, CalendarCheck, Download, Megaphone, NotebookPen, PlaySquare, Sparkles, TrendingUp } from "lucide-react";
import { downloadFile } from "@/lib/download";
import { alertsFor, family, testTrend } from "@/lib/family";
import { weeklyReport } from "@/lib/weeklyReport";
import { LiquidButton } from "../ui/LiquidButton";
import { pointBalance } from "@/lib/eligibility";
import { formatAgo, formatDate } from "@/lib/format";
import { lectures } from "@/lib/lectures";
import { averageMark, schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { useLang } from "@/lib/language";
import type { Presence } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { Pill } from "../ui/Pill";

const TODAY: Record<Presence, { label: string; tone: "plain" | "rose" }> = { present: { label: "At school today", tone: "plain" }, late: { label: "Came late today", tone: "rose" }, absent: { label: "Absent today", tone: "rose" } };

/** What a parent sees: their own child's day, marks and homework. Nothing here can be changed. */
export function ChildView() {
  const { state, student } = useApp();
  const now = useNow();
  const school = schoolOf(state);
  const today = state.register[student.id];
  const homework = state.homework.filter((h) => h.schoolId === school.id).sort((a, b) => a.dueAt - b.dueAt);
  const notices = state.notices.filter((n) => n.schoolId === school.id).sort((a, b) => b.at - a.at).slice(0, 3);
  const shared = lectures.use().filter((l) => l.school === school.id).length;
  const overall = averageMark(state.marks, student.id);
  const first = student.name.split(" ")[0];
  const lang = useLang();
  const { leaves } = family.use();
  const alerts = alertsFor(state, student.id, now);
  const trend = testTrend(state, student.id);
  return (
    <>
      <Heading title={lang === "ur" ? `${first} کی پیش رفت` : `${first}'s progress`}>{school.name} · {school.className}. {lang === "ur" ? "آپ یہاں سب کچھ دیکھ سکتے ہیں؛ اسے صرف اسکول بدل سکتا ہے۔" : "You can see everything here; only the school can change it."}</Heading>
      <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Glass><CalendarCheck size={20} className="text-leaf" aria-hidden /><p className="mt-2 text-2xl font-extrabold">{today ? TODAY[today].label : "Register not taken yet"}</p><p className="text-sm text-soft">Today&apos;s register</p></Glass>
        <Glass><BookOpen size={20} className="text-leaf" aria-hidden /><p className="mt-2 text-3xl font-extrabold">{overall === undefined ? "None yet" : `${overall}%`}</p><p className="text-sm text-soft">Average of all marks</p></Glass>
        <Glass><Sparkles size={20} className="text-leaf" aria-hidden /><p className="mt-2 text-3xl font-extrabold">{pointBalance(student.ledger)}</p><p className="text-sm text-soft">Reward points</p></Glass>
        <Glass><PlaySquare size={20} className="text-leaf" aria-hidden /><p className="mt-2 text-3xl font-extrabold">{shared}</p><p className="text-sm text-soft">Lectures shared by teachers</p></Glass>
      </Stagger>
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        <Glass>
          <h2 className="flex items-center gap-2 text-xl font-bold"><BellRing size={19} className="text-leaf" aria-hidden /> Needs your attention</h2>
          {alerts.length === 0 ? <p className="mt-2 text-soft">Nothing right now.</p> : (
            <ul className="mt-2 grid gap-2">{alerts.map((a) => <li key={a.text} className={`rounded-2xl p-3 text-[15px] ${a.tone === "rose" ? "bg-[#fde3e6] text-rose-ink" : "bg-[#fdf1d8]"}`}>{lang === "ur" ? a.ur : a.text}</li>)}</ul>
          )}
          <LiquidButton className="mt-4 w-full" onClick={() => downloadFile(`${student.name.toLowerCase().replace(/\W+/g, "-")}-weekly-report.html`, weeklyReport(state, student.id, Date.now(), leaves), "text/html")}><Download size={17} aria-hidden /> Weekly report, English and Urdu</LiquidButton>
        </Glass>
        <Glass>
          <h2 className="flex items-center gap-2 text-xl font-bold"><TrendingUp size={19} className="text-leaf" aria-hidden /> Monthly tests</h2>
          <p className="text-sm text-soft">Average of all subjects in each test</p>
          <div className="mt-4 flex h-40 items-end gap-4">
            {trend.map((t, i) => (
              <div key={t.title} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-sm font-bold">{t.percent}%</span>
                <div className={`w-full rounded-t-xl ${i === trend.length - 1 ? "bg-leaf" : "bg-leaf-pale"}`} style={{ height: `${t.percent}%` }} />
                <span className="text-xs text-soft">{t.title.replace(" test", "")}</span>
              </div>
            ))}
          </div>
        </Glass>
        <Glass>
          <h2 className="text-xl font-bold">Marks by subject</h2>
          <ul className="mt-3 grid gap-3">
            {school.courses.map((c) => {
              const avg = averageMark(state.marks, student.id, c.id);
              return (
                <li key={c.id}>
                  <div className="flex justify-between text-[15px]"><span className="font-semibold">{c.subject}</span><span className={avg !== undefined && avg < 50 ? "font-bold text-rose-ink" : "font-bold"}>{avg === undefined ? "No marks yet" : `${avg}%`}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-[#e3eaf3]"><div className={`h-2 rounded-full ${avg !== undefined && avg < 50 ? "bg-[#d4525f]" : "bg-leaf"}`} style={{ width: `${avg ?? 0}%` }} /></div>
                </li>
              );
            })}
          </ul>
        </Glass>
        <div className="grid gap-5">
          <Glass>
            <h2 className="flex items-center gap-2 text-xl font-bold"><NotebookPen size={19} className="text-leaf" aria-hidden /> Homework</h2>
            <ul className="mt-2">
              {homework.map((h) => {
                const done = state.homeworkDone.includes(h.id);
                return <li key={h.id} className="flex items-center justify-between gap-3 border-b border-[#dbe5f0]/80 py-2.5 last:border-0"><span><span className="font-semibold" dir="auto">{h.title}</span><span className="block text-sm text-soft">{school.courses.find((c) => c.id === h.courseId)?.subject} · due {formatDate(h.dueAt)}</span></span><Pill tone={done ? "plain" : h.dueAt < now ? "rose" : "plain"}>{done ? "Done" : h.dueAt < now ? "Late" : "Not done yet"}</Pill></li>;
              })}
              {homework.length === 0 && <li className="text-soft">No homework set.</li>}
            </ul>
          </Glass>
          <Glass>
            <h2 className="flex items-center gap-2 text-xl font-bold"><Megaphone size={19} className="text-leaf" aria-hidden /> From the school</h2>
            <ul className="mt-2">
              {notices.map((n) => <li key={n.id} className="border-b border-[#dbe5f0]/80 py-2.5 last:border-0"><p className="font-semibold" dir="auto">{n.title}</p><p className="text-[15px]" dir="auto">{n.body}</p><p className="text-sm text-soft">{formatAgo(n.at, now)}</p></li>)}
              {notices.length === 0 && <li className="text-soft">No notices.</li>}
            </ul>
          </Glass>
        </div>
      </Stagger>
    </>
  );
}
