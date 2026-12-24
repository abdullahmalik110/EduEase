"use client";

import { motion } from "framer-motion";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { DAY, eighteenthBirthday, formatDate, formatNationalId } from "@/lib/format";
import { useApp } from "@/lib/store";
import { idPrefix, initials } from "../shell/TopBar";
import { Glass } from "../ui/Glass";
import { LIQUID } from "../ui/motion";
import { Pill } from "../ui/Pill";
import { Guilloche } from "./Guilloche";

function timeUntil(at: number) {
  const months = Math.ceil((at - Date.now()) / (DAY * 30.44));
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years && `${years} yr`, rest && `${rest} mo`].filter(Boolean).join(" ");
}

export function PassportCard({ className = "" }: { className?: string }) {
  const { student, state, dispatch } = useApp();
  const adultAt = eighteenthBirthday(student.dateOfBirth);
  const adult = adultAt <= Date.now();
  const recovery = state.recovery[student.id];
  const steps = [
    { title: "B-Form", note: formatDate(student.dateOfBirth + 40 * DAY), done: true },
    { title: "EduEase passport", note: "Active", done: true },
    { title: "CNIC at 18", note: adult ? "Same number, issued" : `In ${timeUntil(adultAt)}`, done: adult },
  ];
  const mrz = [`I<PAK${student.nationalId}`, student.mrzName].map((l) => l.padEnd(30, "<"));

  return (
    <Glass className={`relative flex flex-col overflow-hidden ${className}`} aria-label="Student passport">
      <Guilloche className="absolute -top-28 -right-36 size-[500px] opacity-30 [mask-image:linear-gradient(to_right,transparent_15%,black_75%)]" />
      <div className="relative flex items-start gap-4 sm:gap-5">
        <div aria-hidden className="grid size-20 shrink-0 place-items-center rounded-[26px] bg-linear-to-br from-sky-tint via-white to-mint text-3xl font-extrabold text-leaf-deep shadow-[inset_0_2px_2px_white,0_8px_20px_-8px_rgb(24_52_88/0.3)] sm:size-24">{initials(student.name)}</div>
        <div className="min-w-0 pt-1">
          <h1 className="text-[28px] leading-tight font-extrabold sm:text-4xl">{student.name}</h1>
          <p className="mt-1 text-soft">{student.classLabel}</p>
          <p className="text-soft">{student.school}, {student.district}</p>
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center gap-2">
        <span className="glass-inset inline-flex items-center gap-2 rounded-full bg-white/80! px-4 py-2 font-mono text-[15px] font-semibold sm:text-lg"><Lock size={15} className="text-leaf" aria-hidden />{idPrefix(student)}-{formatNationalId(student.nationalId)}</span>
        <Pill tone="leaf"><ShieldCheck size={14} aria-hidden /> Never changes</Pill>
      </div>

      <ol className="relative mt-6 grid grid-cols-3" aria-label="Identity steps">
        {steps.map((s, i) => (
          <li key={s.title} className="relative pr-2">
            {i < 2 && <span aria-hidden className={`absolute top-3 left-7 h-0.5 w-[calc(100%-1.9rem)] rounded ${steps[i + 1]!.done ? "bg-leaf" : "bg-[#cfdbe9]"}`} />}
            <span className={`relative grid size-6 place-items-center rounded-full ${s.done ? "bg-leaf text-white" : "bg-white ring-2 ring-[#b9c9dc]"}`}>{s.done && <Check size={14} strokeWidth={3.5} aria-hidden />}</span>
            <p className="mt-2 text-sm leading-tight font-bold">{s.title}</p>
            <p className="text-[13px] text-soft">{s.note}</p>
          </li>
        ))}
      </ol>

      <div className="glass-inset relative mt-6 flex items-center gap-4 rounded-3xl p-4">
        <div className="min-w-0 flex-1">
          <p id="recovery-label" className="text-[15px] font-bold">Guardian recovery</p>
          <p className="text-sm text-soft">{recovery ? `${student.guardian.name} (${student.guardian.relation.toLowerCase()}), ${student.guardian.phoneMasked}` : "Off. Lost access means a visit to a facilitation centre."}</p>
        </div>
        <button type="button" role="switch" aria-checked={recovery} aria-labelledby="recovery-label" onClick={() => dispatch({ type: "recovery" })}
          className={`flex h-9 w-16 shrink-0 items-center rounded-full p-1 transition-colors ${recovery ? "liquid-leaf justify-end" : "justify-start bg-[#c6d3e2]"}`}>
          <motion.span layout transition={LIQUID} className="size-7 rounded-full bg-white shadow-md" />
        </button>
      </div>

      <div aria-hidden className="relative mt-auto pt-6 font-mono text-[clamp(11px,3.7vw,17px)] leading-relaxed font-medium whitespace-pre text-ink/60 [font-variant-ligatures:none] lg:text-[clamp(13px,1.45vw,17px)]">
        {mrz.map((l) => <p key={l}>{l}</p>)}
      </div>
    </Glass>
  );
}
