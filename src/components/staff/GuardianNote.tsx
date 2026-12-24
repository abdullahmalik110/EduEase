"use client";

import { MessageSquareText, Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { concernsOf, draftWithModel, fillName, templateNote, type NoteLang } from "@/lib/guardian";
import type { Watch } from "@/lib/insights";
import { NOTE_MAX, schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { LiquidButton } from "../ui/LiquidButton";
import { Sheet } from "../ui/Sheet";

/** The AI drafts, the teacher reads and edits, and nothing goes until the teacher presses Send. */
export function GuardianNote({ watch, onClose }: { watch: Watch | null; onClose: () => void }) {
  return <Sheet open={watch !== null} onClose={onClose} title="Note to the guardian">{watch && <Draft key={watch.id} watch={watch} onDone={onClose} />}</Sheet>;
}

function Draft({ watch, onDone }: { watch: Watch; onDone: () => void }) {
  const { state, dispatch } = useApp();
  const first = watch.name.split(" ")[0]!;
  const { staff } = schoolOf(state);
  const teacher = `${staff.name}, ${staff.role.toLowerCase()}`;
  const { concerns, subject } = concernsOf(watch);
  const [lang, setLang] = useState<NoteLang>("ur");
  const [text, setText] = useState(() => fillName(templateNote("ur", concerns, subject, teacher), first));
  const [source, setSource] = useState<"fixed" | "ai" | "edited">("fixed");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const student = state.students[watch.id as keyof typeof state.students];
  const to = student ? `${student.guardian.name}, ${student.guardian.phoneMasked}` : "The guardian's number on the school roll";

  function pick(next: NoteLang) {
    setLang(next);
    setText(fillName(templateNote(next, concerns, subject, teacher), first));
    setSource("fixed");
    setFailed(false);
  }
  async function askAi() {
    setBusy(true);
    setFailed(false);
    const draft = await draftWithModel(lang, concerns, subject);
    setBusy(false);
    if (draft) { setText(fillName(draft, first)); setSource("ai"); } else setFailed(true);
  }
  function send() {
    dispatch({ type: "guardian-note", personId: watch.id, text, now: Date.now() });
    onDone();
  }
  return (
    <div className="grid gap-4">
      <p className="text-[15px] text-soft">For <strong className="text-ink">{watch.name}</strong>. Why: {watch.reasons.join(", ").toLowerCase() || "a general check-in"}.</p>
      <div role="radiogroup" aria-label="Language of the note" className="flex w-fit rounded-full bg-[#dfe7f1] p-1">
        {([["ur", "اردو"], ["en", "English"]] as const).map(([code, name]) => (
          <button key={code} type="button" role="radio" aria-checked={lang === code} lang={code} onClick={() => pick(code)} className={`min-h-9 rounded-full px-4 text-sm font-bold ${lang === code ? "liquid-leaf text-white" : "text-soft"}`}>{name}</button>
        ))}
      </div>
      <label htmlFor="note-text" className="-mb-2 font-bold">Message</label>
      <textarea id="note-text" className="field min-h-36" dir={lang === "ur" ? "rtl" : "ltr"} lang={lang} maxLength={NOTE_MAX} value={text} onChange={(e) => { setText(e.target.value); setSource("edited"); }} />
      <p className="-mt-2 text-sm text-soft">
        {source === "ai" ? "Drafted by AI from the concerns only, with no name, mark or number sent. Read it before sending." : source === "edited" ? "Edited by you." : "A fixed draft. Ask AI for a warmer one, or edit it yourself."}
        {" "}{text.length} of {NOTE_MAX} characters.
      </p>
      {failed && <p className="rounded-2xl bg-amber-tint p-3 text-sm text-amber-ink">The AI could not draft a note just now, so the fixed draft stays. You can still edit and send it.</p>}
      <LiquidButton tone="clear" onClick={askAi} disabled={busy}><Sparkles size={17} aria-hidden /> {busy ? "Drafting…" : "Draft it with AI"}</LiquidButton>
      <div className="glass-inset rounded-3xl p-4 text-[15px]"><p className="flex items-center gap-2 font-bold"><MessageSquareText size={17} className="text-leaf" aria-hidden /> To: {to}</p><p className="text-sm text-soft">Simulated text message in this demo. Nothing is sent outside the app.</p></div>
      <LiquidButton size="lg" onClick={send} disabled={!text.trim() || text.includes("{name}")}><Send size={18} aria-hidden /> Approve and send</LiquidButton>
    </div>
  );
}
