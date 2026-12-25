"use client";

import { MessageSquareText, PhoneCall, Send } from "lucide-react";
import { useState } from "react";
import { accountById } from "@/data/schools";
import { addNote, family } from "@/lib/family";
import { formatAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";

/** Texts about this child, and the parent's own notes to the class teacher with their answers. */
export function MessagesView() {
  const { state, student } = useApp();
  const now = useNow();
  const me = state.account ? accountById(state.account).name : student.guardian.name;
  const sent = state.outbox.filter((m) => m.studentId === student.id || m.personId === student.id);
  const notes = family.use().notes.filter((n) => n.studentId === student.id);
  const [text, setText] = useState("");
  const [callMe, setCallMe] = useState(false);
  const send = () => { if (!text.trim() && !callMe) return; addNote({ studentId: student.id, school: student.schoolId, from: me, text: text.trim(), callMe }); setText(""); setCallMe(false); };
  return (
    <>
      <Heading title="Messages">Texts the school sent about {student.name.split(" ")[0]}, and your notes to the class teacher.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <Glass>
          <h2 className="text-xl font-bold">Write to the class teacher</h2>
          <form className="mt-3 grid gap-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <label htmlFor="parent-note" className="sr-only">Your message</label>
            <textarea id="parent-note" className="field min-h-24" dir="auto" value={text} onChange={(e) => setText(e.target.value)} placeholder="For example, Hamza will bring the form tomorrow" />
            <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={callMe} onChange={(e) => setCallMe(e.target.checked)} className="size-5 accent-[var(--color-leaf)]" /> <PhoneCall size={16} aria-hidden /> Please call me back on {student.guardian.phoneMasked}</label>
            <LiquidButton type="submit" disabled={!text.trim() && !callMe}><Send size={16} aria-hidden /> Send to the teacher</LiquidButton>
          </form>
          <ul className="mt-4 grid gap-3">
            {notes.map((n) => (
              <li key={n.id} className="glass-inset rounded-3xl p-4 text-[15px]">
                <p className="text-sm text-soft">You · {formatAgo(n.at, now)}{n.callMe ? " · asked for a call" : ""}</p>
                {n.text && <p className="mt-1" dir="auto">{n.text}</p>}
                {n.answeredAt ? <p className="mt-2 rounded-2xl bg-mint/70 p-3" dir="auto"><strong>Teacher:</strong> {n.answer ?? (n.called ? "Called you back." : "Seen.")}{n.called && n.answer ? " (also called you)" : ""}</p> : <p className="mt-2 text-sm text-soft">The teacher has not answered yet.</p>}
              </li>
            ))}
          </ul>
        </Glass>
        <div className="grid gap-4">
          {sent.length === 0 && <p className="glass rounded-[28px] p-6 text-soft">No texts from the school yet. When a teacher writes to you, or your child misses school, it shows here.</p>}
          {sent.map((m) => (
            <Glass key={m.id}>
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 font-bold"><MessageSquareText size={18} className="text-leaf" aria-hidden />{m.by}</p><Pill tone={m.kind === "alert" ? "rose" : "plain"}>{m.kind === "alert" ? "Alert" : "From a teacher"}</Pill></div>
              <p className="mt-2 text-[15px]" dir="auto">{m.text}</p>
              <p className="mt-1 text-sm text-soft">{formatAgo(m.at, now)}</p>
            </Glass>
          ))}
        </div>
      </Stagger>
    </>
  );
}
