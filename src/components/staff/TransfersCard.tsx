"use client";

import { ArrowRightLeft, BadgeCheck } from "lucide-react";
import { useState } from "react";
import { DESTINATIONS } from "@/data/history";
import { formatAgo } from "@/lib/format";
import { checkLine, transferLines } from "@/lib/history";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";

/** The school that lets a student go signs a leaving line; the school that takes them in signs a joining line. */
export function TransfersCard() {
  const { state, dispatch } = useApp();
  const now = useNow();
  const school = schoolOf(state);
  const places = DESTINATIONS.filter((d) => d.schoolId !== school.id);
  const open = new Set(state.transfers.filter((t) => !t.joinedAt).map((t) => t.personId));
  const choices = school.roster.filter((p) => !open.has(p.id));
  const [who, setWho] = useState(choices[0]?.id ?? "");
  const [to, setTo] = useState(places[0]!.name);
  const [sure, setSure] = useState(false);
  const leaving = state.transfers.filter((t) => t.from === school.id);
  const joining = state.transfers.filter((t) => t.toId === school.id);
  const valid = (t: (typeof state.transfers)[number]) => transferLines(t).every(checkLine);
  const person = school.roster.find((p) => p.id === who);
  return (
    <Glass>
      <h2 className="flex items-center gap-2 text-xl font-bold"><ArrowRightLeft size={19} className="text-leaf" aria-hidden /> Moves between schools</h2>
      <p className="text-[15px] text-soft">Sign a leaving certificate here. The new school signs the student in, so a child who never arrives shows up at once.</p>
      {joining.filter((t) => !t.joinedAt).map((t) => (
        <div key={t.id} className="glass-inset mt-3 rounded-3xl p-4">
          <p className="font-bold">{t.name} is joining from another school</p>
          <p className="text-sm text-soft">Left {formatAgo(t.leftAt, now)}. {valid(t) ? "Leaving line signed and checked." : "The leaving line fails the check."}</p>
          <LiquidButton className="mt-3 w-full" disabled={!valid(t)} onClick={() => dispatch({ type: "transfer-in", id: t.id, now: Date.now() })}>Sign them in</LiquidButton>
        </div>
      ))}
      <label htmlFor="tr-who" className="mt-4 mb-2 block font-bold">Student</label>
      <select id="tr-who" className="field" value={who} onChange={(e) => { setWho(e.target.value); setSure(false); }}>{choices.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <label htmlFor="tr-to" className="mt-3 mb-2 block font-bold">Moving to</label>
      <select id="tr-to" className="field" value={to} onChange={(e) => { setTo(e.target.value); setSure(false); }}>{places.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}</select>
      {!sure
        ? <LiquidButton tone="clear" className="mt-4 w-full" disabled={!person} onClick={() => setSure(true)}>Sign a leaving certificate</LiquidButton>
        : <div className="glass-inset mt-4 rounded-3xl p-4"><p className="font-bold">Sign {person?.name}'s leaving certificate for {to}?</p><p className="text-sm text-soft">It is added to their school history and can't be changed. In this demo the class list stays as it is.</p><div className="mt-3 flex gap-2"><LiquidButton className="flex-1" onClick={() => { dispatch({ type: "transfer-out", personId: who, to, now: Date.now() }); setSure(false); }}>Yes, sign it</LiquidButton><LiquidButton tone="clear" className="flex-1" onClick={() => setSure(false)}>Not now</LiquidButton></div></div>}
      {leaving.length > 0 && (
        <ul className="mt-4">
          {leaving.map((t) => <li key={t.id} className="flex items-start gap-2 border-b border-[#dbe5f0]/80 py-2.5 text-[15px] last:border-0"><BadgeCheck size={17} className={`mt-0.5 shrink-0 ${valid(t) ? "text-leaf" : "text-rose-ink"}`} aria-hidden /><span><span className="font-semibold">{t.name}</span> to {t.to}<span className="block text-sm text-soft">{t.joinedAt ? `Joined ${formatAgo(t.joinedAt, now)}` : `Left ${formatAgo(t.leftAt, now)}, not joined yet`}</span></span></li>)}
        </ul>
      )}
    </Glass>
  );
}
