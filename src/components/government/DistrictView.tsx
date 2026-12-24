"use client";

import { FileClock, MessageSquareWarning, School } from "lucide-react";
import { SCHOOLS } from "@/data/schools";
import { formatAgo, formatNumber, maskName } from "@/lib/format";
import { issuesOf } from "@/lib/complaints";
import { impactOf } from "@/lib/impact";
import { classAverage } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { isOpen, isPending, personName, schoolRating } from "@/lib/summary";
import type { ViewId } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Bar } from "../ui/Bar";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { Stat } from "../ui/Stat";
import { Timer } from "../ui/Timer";

export function DistrictView() {
  const { state, dispatch } = useApp();
  const now = useNow();
  const go = (view: ViewId) => dispatch({ type: "view", view });
  const requests = state.cases.filter(isPending);
  const complaints = state.complaints.filter(isOpen);
  const issues = issuesOf(complaints);
  const tasks = state.tasks.filter((t) => t.status !== "done");
  const given = state.funding.reduce((sum, b) => sum + b.tuition + b.stipend, 0);
  const students = state.cohorts.reduce((sum, c) => sum + c.students, 0);
  const funded = state.cohorts.reduce((sum, c) => sum + c.funded, 0);
  const late = (items: { dueAt: number }[]) => items.filter((i) => i.dueAt < now).length;
  const note = (items: { dueAt: number }[]) => (late(items) ? `${late(items)} late` : "All on time");
  const impact = impactOf(state.cases, state.complaints);
  const share = (n?: number) => (n === undefined ? "None yet" : `${Math.round(n * 100)}%`);
  const urgent = [
    ...requests.map((c) => ({ id: c.id, dueAt: c.dueAt, title: c.programmeTitle, detail: `${c.classLabel}, ${c.area}`, view: "requests" as const, Icon: FileClock })),
    ...issues.map((i) => ({ id: i.lead.id, dueAt: i.dueAt, title: i.lead.detail, detail: `${SCHOOLS[i.lead.schoolId].name}${i.students > 1 ? `, ${i.students} students` : ""}`, view: "complaints" as const, Icon: MessageSquareWarning })),
    ...tasks.map((t) => ({ id: t.id, dueAt: t.dueAt, title: t.title, detail: t.school, view: "schools" as const, Icon: School })),
  ].sort((a, b) => a.dueAt - b.dueAt).slice(0, 5);
  return (
    <>
      <Heading title="Lahore district">Schools, requests, complaints and money, all in one place.</Heading>
      <Stagger className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={requests.length} label="Requests waiting" note={note(requests)} alert={late(requests) > 0} onOpen={() => go("requests")} />
        <Stat value={complaints.length} label="Open complaints" note={note(complaints)} alert={late(complaints) > 0} onOpen={() => go("complaints")} />
        <Stat value={tasks.length} label="School checks" note={note(tasks)} alert={late(tasks) > 0} onOpen={() => go("schools")} />
        <Stat value={`${funded}/${students}`} label="Students funded" note={`PKR ${formatNumber(given)} given`} onOpen={() => go("funding")} />
      </Stagger>
      <h2 className="mt-8 text-xl font-bold">What EduEase has changed</h2>
      <p className="text-[15px] text-soft">Worked out from the records as they stand. These are the measures to track in a pilot.</p>
      <Stagger className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={impact.decisionHours === undefined ? "None yet" : `${impact.decisionHours.toFixed(1)} h`} label="Average time to a decision" note={`${impact.decided} ${impact.decided === 1 ? "request" : "requests"} decided by a person`} />
        <Stat value={share(impact.decidedOnTime)} label="Decided before the deadline" note={`Complaints answered on time: ${share(impact.answeredOnTime)}`} />
        <Stat value={impact.joined} label="Repeat reports joined" note="One answer reaches every student" onOpen={() => go("complaints")} />
        <Stat value={impact.formsFilled} label="Forms filled for students" note="From the Verified CV, nothing typed" onOpen={() => go("requests")} />
      </Stagger>
      <Stagger className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        <Glass className="lg:col-span-7">
          <h2 className="text-xl font-bold">Least time left</h2>
          <ul className="mt-1">
            {urgent.map((u) => (
              <li key={u.id} className="border-b border-[#dbe5f0]/80 last:border-0">
                <button type="button" onClick={() => go(u.view)} className="flex w-full items-start gap-3 py-3.5 text-left">
                  <u.Icon size={20} className="mt-0.5 shrink-0 text-leaf" aria-hidden />
                  <span className="min-w-0 flex-1"><span className="block font-bold">{u.title}</span><span className="block text-sm text-soft">{u.detail}</span><span className="mt-1.5 block sm:hidden"><Timer dueAt={u.dueAt} /></span></span>
                  <span className="hidden sm:block"><Timer dueAt={u.dueAt} /></span>
                </button>
              </li>
            ))}
          </ul>
        </Glass>
        <div className="grid gap-5 lg:col-span-5">
          <Glass>
            <h2 className="text-xl font-bold">Schools at a glance</h2>
            <ul className="mt-2">
              {Object.values(SCHOOLS).map((s) => {
                const average = classAverage(state.marks, s.roster) ?? 0;
                const rating = schoolRating(state.reviews, s.id);
                return (
                  <li key={s.id} className="border-b border-[#dbe5f0]/80 py-3.5 last:border-0 last:pb-0">
                    <p className="font-bold">{s.name}</p>
                    <p className="mt-1.5 mb-1.5 flex justify-between text-sm font-semibold"><span>Average marks {average}%</span><span>{rating ? `Rated ${rating} of 5` : "Not rated yet"}</span></p>
                    <Bar value={average / 100} label={`Average marks at ${s.name}`} />
                  </li>
                );
              })}
            </ul>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">Records opened</h2>
            <p className="text-[15px] text-soft">Students can see each entry about them.</p>
            {state.access.length === 0 ? <p className="mt-3 text-[15px]">No student record has been opened.</p> : (
              <ul className="mt-2">{state.access.slice(0, 5).map((a) => <li key={a.id} className="border-b border-[#dbe5f0]/80 py-2.5 text-[15px] last:border-0"><strong>{maskName(personName(a.personId))}</strong> {a.reason}<span className="block text-sm text-soft">{formatAgo(a.at, now)}</span></li>)}</ul>
            )}
          </Glass>
        </div>
      </Stagger>
    </>
  );
}
