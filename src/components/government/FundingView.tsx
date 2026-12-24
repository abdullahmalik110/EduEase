"use client";

import { FOUNDATIONS } from "@/data/mockData";
import { formatPkr } from "@/lib/format";
import { useApp } from "@/lib/store";
import { FundingLedger } from "../foundation/FundingLedger";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";

export function FundingView() {
  const { state } = useApp();
  const total = state.funding.reduce((sum, b) => sum + b.tuition + b.stipend, 0);
  const needed = state.cohorts.reduce((sum, c) => sum + (c.students - c.funded) * (c.tuitionPerTerm + c.stipendPerTerm), 0);
  return (
    <>
      <Heading title="Funding">Who gave, which groups it reached, and what is still missing.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 lg:grid-cols-12">
        <div className="grid gap-5 lg:col-span-6">
          <Glass>
            <h2 className="text-xl font-bold">Groups</h2>
            <p className="text-[15px] text-soft">{formatPkr(needed)} is needed to fund everyone for a term.</p>
            <ul className="mt-2">
              {state.cohorts.map((c) => (
                <li key={c.id} className="border-b border-[#dbe5f0]/80 py-4 last:border-0 last:pb-0">
                  <p className="flex justify-between gap-3 font-bold">{c.title}<span className="tabular-nums">{c.funded} of {c.students}</span></p>
                  <p className="mb-2 text-sm text-soft">{c.area}</p>
                  <Bar value={c.funded / c.students} label={`${c.title} funded`} />
                </li>
              ))}
            </ul>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">Foundations</h2>
            {FOUNDATIONS.map((name) => {
              const gave = state.funding.filter((b) => b.foundation === name).reduce((sum, b) => sum + b.tuition + b.stipend, 0);
              return <div key={name} className="mt-4"><p className="mb-1.5 flex flex-wrap justify-between gap-x-3 text-[15px] font-semibold">{name}<span className="tabular-nums">{formatPkr(gave)}</span></p><Bar value={gave / total} label={`Share given by ${name}`} /></div>;
            })}
          </Glass>
        </div>
        <div className="lg:col-span-6"><FundingLedger /></div>
      </Stagger>
    </>
  );
}
