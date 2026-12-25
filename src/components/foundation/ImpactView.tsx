"use client";

import { Calculator, Download, HandHeart, Printer } from "lucide-react";
import { useState } from "react";
import { accountById } from "@/data/schools";
import { firstBrokenBlock } from "@/lib/crypto";
import { downloadFile, toCsv } from "@/lib/download";
import { formatPkr } from "@/lib/format";
import { fundingGap, planBudget } from "@/lib/insights";
import { useApp } from "@/lib/store";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Stat } from "../ui/Stat";

/** Plans a budget across groups and reports what gifts paid for. Money moves only when the donor presses Fund. */
export function ImpactView() {
  const { state, dispatch } = useApp();
  const org = accountById(state.account!).org!;
  const mine = state.funding.filter((b) => b.foundation === org);
  const all = state.funding.reduce((s, b) => s + b.tuition + b.stipend, 0);
  const given = mine.reduce((s, b) => s + b.tuition + b.stipend, 0);
  const students = mine.reduce((s, b) => s + b.students, 0);
  const gap = fundingGap(state.cohorts);
  const [budget, setBudget] = useState(500000);
  const [sure, setSure] = useState(false);
  const plan = planBudget(state.cohorts, budget);
  const broken = firstBrokenBlock(state.funding);
  function fundPlan() {
    const now = Date.now();
    for (const r of plan.rows) dispatch({ type: "fund", cohortId: r.id, students: r.students, now });
    setSure(false);
  }
  function report() {
    downloadFile(`${org.toLowerCase().replace(/\W+/g, "-")}-impact-report.csv`, toCsv([
      ["Date", "Group", "Students", "School fees PKR", "Stipends PKR", "Ledger entry"],
      ...mine.map((b) => [new Date(b.at).toISOString().slice(0, 10), state.cohorts.find((c) => c.id === b.cohortId)?.title ?? b.cohortId, b.students, b.tuition, b.stipend, b.hash.slice(0, 16)]),
    ]));
  }
  /** A one-page report for donors, opened ready to print or save as PDF. Groups only, never a student. */
  function printable() {
    const esc = (v: string | number) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    const rows = state.cohorts.map((c) => {
      const paid = mine.filter((b) => b.cohortId === c.id);
      const n = paid.reduce((t, b) => t + b.students, 0);
      const pkr = paid.reduce((t, b) => t + b.tuition + b.stipend, 0);
      return `<tr><td>${esc(c.title)}<br><small>${esc(c.area)}</small></td><td>${n}</td><td>${esc(formatPkr(pkr))}</td><td>${c.funded} of ${c.students}</td></tr>`;
    }).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(org)} impact report</title><style>
      body{font-family:system-ui,sans-serif;color:#13283d;max-width:760px;margin:40px auto;padding:0 20px}h1{margin:0 0 4px}p{color:#4f6b61}
      .k{display:flex;gap:16px;margin:24px 0}.k div{flex:1;border:1px solid #d6e3dc;border-radius:14px;padding:14px}.k b{display:block;font-size:26px;color:#0b6b4c}
      table{width:100%;border-collapse:collapse;margin-top:12px}td,th{text-align:left;padding:10px 8px;border-bottom:1px solid #e3ebe7}small{color:#6b7f76}
      footer{margin-top:28px;font-size:13px;color:#6b7f76}@media print{button{display:none}}</style></head><body>
      <button onclick="print()" style="float:right;padding:8px 14px;border-radius:999px;border:0;background:#0b6b4c;color:#fff">Print or save as PDF</button>
      <h1>${esc(org)}</h1><p>What your gifts paid for, by EduEase, ${esc(new Date().toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" }))}</p>
      <div class="k"><div><b>${students}</b>student terms paid for</div><div><b>${esc(formatPkr(given))}</b>given</div><div><b>${broken === -1 ? "Intact" : "Check needed"}</b>public ledger, ${state.funding.length} entries</div></div>
      <table><tr><th>Group</th><th>Students you paid for</th><th>Amount</th><th>Group funded now</th></tr>${rows}</table>
      <footer>Students are shown only in groups of five or more, never by name. Fees go to schools and stipends to guardians. Every gift has a ledger entry anyone can check.</footer>
      </body></html>`;
    downloadFile(`${org.toLowerCase().replace(/\W+/g, "-")}-impact-report.html`, html, "text/html");
  }
  return (
    <>
      <Heading title="Impact">Plan your next gift and report what the last ones paid for. Students stay in groups of five or more, never named.</Heading>
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={students} label="Student terms you paid for" note={formatPkr(given)} />
        <Stat value={all ? `${Math.round((given / all) * 100)}%` : "None"} label="Your share of all gifts" note="Across every foundation" />
        <Stat value={gap.students} label="Still waiting" note={`${formatPkr(gap.cost)} to fund all`} onOpen={() => dispatch({ type: "view", view: "groups" })} />
        <Stat value={broken === -1 ? "Intact" : "Broken"} label="Public ledger" note={broken === -1 ? `${state.funding.length} entries check out` : `Entry ${broken + 1} was changed`} alert={broken !== -1} onOpen={() => dispatch({ type: "view", view: "ledger" })} />
      </Stagger>
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        <Glass className="lg:col-span-7">
          <h2 className="flex items-center gap-2 text-xl font-bold"><Calculator size={19} className="text-leaf" aria-hidden /> Plan a budget</h2>
          <p className="text-[15px] text-soft">Each student goes to the group with the smallest share funded, so no group is left behind.</p>
          <label htmlFor="budget" className="mt-4 mb-2 block font-bold">Budget in PKR</label>
          <input id="budget" className="field" type="number" min={0} step={10000} inputMode="numeric" value={budget} onChange={(e) => { setBudget(Number(e.target.value) || 0); setSure(false); }} />
          {plan.rows.length === 0 ? <p className="mt-4 text-soft">This budget is under the cost of one student for a term.</p> : (
            <>
              <ul className="mt-4">{plan.rows.map((r) => <li key={r.id} className="flex justify-between gap-3 border-b border-[#dbe5f0]/80 py-2.5 last:border-0"><span><span className="block font-semibold">{r.title}</span><span className="text-sm text-soft">{r.students} {r.students === 1 ? "student" : "students"}</span></span><span className="font-bold tabular-nums">{formatPkr(r.cost)}</span></li>)}</ul>
              <p className="mt-3 text-[15px]"><strong>{plan.students} students</strong> for one term, {formatPkr(plan.spent)}. {plan.left > 0 && `${formatPkr(plan.left)} left over.`}</p>
              {!sure
                ? <LiquidButton className="mt-4 w-full" onClick={() => setSure(true)}><HandHeart size={18} aria-hidden /> Fund this plan</LiquidButton>
                : <div className="glass-inset mt-4 rounded-3xl p-4"><p className="font-bold">Fund {plan.students} students for {formatPkr(plan.spent)}?</p><p className="text-sm text-soft">Fees go to schools and stipends to guardians. Each gift is added to the public ledger and can't be taken back.</p><div className="mt-3 flex gap-2"><LiquidButton className="flex-1" onClick={fundPlan}>Yes, fund it</LiquidButton><LiquidButton tone="clear" className="flex-1" onClick={() => setSure(false)}>Not now</LiquidButton></div></div>}
            </>
          )}
        </Glass>
        <div className="grid gap-5 lg:col-span-5">
          <Glass>
            <h2 className="text-xl font-bold">How full each group is</h2>
            <ul className="mt-2 grid gap-3">{state.cohorts.map((c) => <li key={c.id}><p className="flex justify-between gap-3 text-[15px] font-semibold">{c.title}<span className="tabular-nums">{c.funded} of {c.students}</span></p><p className="mb-1.5 text-sm text-soft">{c.area}. Average result {c.averageScore}%.</p><Bar value={c.funded / c.students} label={`${c.title} funded`} /></li>)}</ul>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">Report for your board</h2>
            <p className="text-[15px] text-soft">A one-page report to print or save as PDF, and every gift with its ledger entry. No student names.</p>
            <LiquidButton className="mt-4 w-full" onClick={printable}><Printer size={18} aria-hidden /> One-page report for donors</LiquidButton>
            <LiquidButton tone="clear" className="mt-3 w-full" onClick={report}><Download size={18} aria-hidden /> Download every gift as a spreadsheet</LiquidButton>
          </Glass>
        </div>
      </Stagger>
    </>
  );
}
