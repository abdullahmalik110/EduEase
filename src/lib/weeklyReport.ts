import { SCHOOLS } from "@/data/schools";
import { pointBalance } from "./eligibility";
import { alertsFor, leaveStage, testTrend, type LeaveRequest } from "./family";
import { averageMark, type AppState } from "./reducer";
import type { StudentId } from "./types";

const esc = (v: string | number) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const WEEK = 7 * 86_400_000;
const day = (t: number) => new Date(t).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" });

/** One printable page for a parent, in English with the same points in Urdu. Made in the browser; nothing is sent. */
export function weeklyReport(state: AppState, personId: StudentId, now: number, leaves: LeaveRequest[]) {
  const s = state.students[personId];
  const school = SCHOOLS[s.schoolId];
  const trend = testTrend(state, personId);
  const alerts = alertsFor(state, personId, now);
  const hw = state.homework.filter((h) => h.schoolId === school.id && h.dueAt > now - WEEK);
  const done = hw.filter((h) => state.homeworkDone.includes(h.id)).length;
  const notices = state.notices.filter((n) => n.schoolId === school.id && n.at > now - WEEK);
  const mine = leaves.filter((l) => l.studentId === personId && l.at > now - 4 * WEEK);
  const avg = averageMark(state.marks, personId);
  const subjects = school.courses.map((c) => {
    const ms = state.marks.filter((m) => m.personId === personId && m.courseId === c.id).sort((a, b) => a.at - b.at);
    const pc = ms.map((m) => Math.round((m.got / m.of) * 100));
    const last = pc.at(-1), before = pc.at(-2);
    const move = last === undefined || before === undefined ? "" : last > before ? `up ${last - before}` : last < before ? `down ${before - last}` : "same";
    return `<tr><td>${esc(c.subject)}</td><td>${last === undefined ? "None" : `${last}%`}</td><td>${esc(move)}</td></tr>`;
  }).join("");
  const today = state.register[personId];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(s.name)} weekly report</title><style>
  body{font-family:system-ui,"Noto Nastaliq Urdu",sans-serif;color:#13283d;max-width:780px;margin:36px auto;padding:0 20px}h1{margin:0}h2{margin:26px 0 8px}p{color:#4f6b61}
  .k{display:flex;gap:12px;margin:20px 0}.k div{flex:1;border:1px solid #f0cfe0;border-radius:14px;padding:12px}.k b{display:block;font-size:24px;color:#b0306a}
  table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:8px;border-bottom:1px solid #eee}li{margin:4px 0}.ur{direction:rtl;text-align:right;font-size:18px;line-height:2;border-top:2px solid #f0cfe0;margin-top:28px;padding-top:10px}
  .bar{display:inline-block;height:10px;background:#b0306a;border-radius:6px;vertical-align:middle;margin-right:8px}footer{margin-top:24px;font-size:13px;color:#6b7f76}@media print{button{display:none}}</style></head><body>
  <button onclick="print()" style="float:right;padding:8px 14px;border-radius:999px;border:0;background:#b0306a;color:#fff">Print or save as PDF</button>
  <h1>${esc(s.name)}: weekly report</h1><p>${esc(school.name)}, ${esc(school.className)}. Week ending ${esc(day(now))}.</p>
  <div class="k"><div><b>${s.attendance}%</b>attendance this term</div><div><b>${avg === undefined ? "None" : `${avg}%`}</b>average of all marks</div><div><b>${done} of ${hw.length}</b>homework done this week</div><div><b>${pointBalance(s.ledger)}</b>reward points</div></div>
  <p><strong>Today:</strong> ${today ? esc(today) : "register not taken yet"}.</p>
  <h2>Needs your attention</h2>${alerts.length ? `<ul>${alerts.map((a) => `<li>${esc(a.text)}</li>`).join("")}</ul>` : "<p>Nothing this week.</p>"}
  <h2>Monthly tests</h2>${trend.map((t) => `<div><span class="bar" style="width:${t.percent * 3}px"></span>${esc(t.title)}: ${t.percent}%</div>`).join("")}
  <h2>Subjects</h2><table><tr><th>Subject</th><th>Latest test</th><th>Change</th></tr>${subjects}</table>
  ${notices.length ? `<h2>From the school</h2><ul>${notices.map((n) => `<li><strong>${esc(n.title)}</strong>: ${esc(n.body)}</li>`).join("")}</ul>` : ""}
  ${mine.length ? `<h2>Leave requests</h2><ul>${mine.map((l) => `<li>${esc(l.first)} to ${esc(l.last)}: ${esc(l.reason)} (${esc(leaveStage(l))})</li>`).join("")}</ul>` : ""}
  <div class="ur" lang="ur"><h2>ہفتہ وار رپورٹ: ${esc(s.name)}</h2>
  <p>اس ٹرم کی حاضری: ${s.attendance}٪</p><p>تمام نمبروں کی اوسط: ${avg === undefined ? "ابھی کوئی نہیں" : `${avg}٪`}</p>
  <p>اس ہفتے کا ہوم ورک: ${hw.length} میں سے ${done} مکمل</p><p>انعامی پوائنٹس: ${pointBalance(s.ledger)}</p>
  <p>${alerts.length ? `توجہ طلب باتیں: ${alerts.length}۔ تفصیل اوپر انگریزی حصے میں ہے۔` : "اس ہفتے کوئی توجہ طلب بات نہیں۔"}</p></div>
  <footer>Made by EduEase from the school's own records. Only the school can change them.</footer></body></html>`;
}
