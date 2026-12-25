import { formatPkr } from "./format";
import type { Job, JobApplication } from "./types";

const esc = (v: string | number) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A printable offer letter, made in the browser. The employer signs it on paper; EduEase signs nothing. */
export function offerLetter(org: string, by: string, job: Job, a: JobApplication, now: number) {
  const day = new Date(now).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" });
  return `<!doctype html><html><head><meta charset="utf-8"><title>Offer letter: ${esc(a.name)}</title><style>
  body{font-family:Georgia,serif;color:#13283d;max-width:700px;margin:48px auto;padding:0 24px;line-height:1.6}h1{font-size:22px}table{border-collapse:collapse;margin:16px 0}td{padding:6px 14px 6px 0}
  .sign{margin-top:56px;border-top:1px solid #999;width:240px;padding-top:6px}small{color:#667}@media print{button{display:none}}</style></head><body>
  <button onclick="print()" style="float:right;padding:8px 14px;border-radius:999px;border:0;background:#0d6673;color:#fff">Print or save as PDF</button>
  <p>${esc(org)}<br>${esc(day)}</p><h1>Offer of work: ${esc(job.title)}</h1>
  <p>Dear ${esc(a.name)},</p>
  <p>Thank you for applying through EduEase. We are glad to offer you the role of <strong>${esc(job.title)}</strong>.</p>
  <table><tr><td>Place</td><td>${esc(job.place)}</td></tr><tr><td>Hours</td><td>${esc(job.hours)}</td></tr><tr><td>Pay</td><td>${esc(formatPkr(job.pay))} a month</td></tr></table>
  <p>Your studies come first: the hours above are set around school, and you may ask to change them in exam weeks.</p>
  <p>Please reply through EduEase, or visit us with a parent or guardian, to accept this offer.</p>
  <div class="sign">${esc(by)}, for ${esc(org)}</div>
  <p><small>Made with EduEase from a verified application. Valid only when signed by the employer.</small></p></body></html>`;
}
