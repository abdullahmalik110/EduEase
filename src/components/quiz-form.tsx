"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadDraft, saveDraft, sendDraft, type Draft } from "@/lib/quiz-outbox";

type Props = {
  studentId: number;
  quizId: number;
  /** Already in the reader's language, so no translation code is sent to the phone. */
  questions: { id: number; prompt: string; options: string[] }[];
  text: { send: string; sending: string; waiting: string; refused: string; missing: string; retry: string; saved: string };
};

export function QuizForm({ studentId, quizId, questions, text }: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "waiting" | "refused" | "missing">("idle");
  const busy = useRef(false);

  const send = useCallback(
    async (d: Draft) => {
      if (busy.current) return;
      busy.current = true;
      setState("sending");
      const outcome = await sendDraft(studentId, d);
      busy.current = false;
      if (outcome === "offline") setState("waiting");
      else if (outcome === "refused") setState("refused");
      else window.location.assign(`/student/quizzes/result/${outcome.sent}`);
    },
    [studentId],
  );

  useEffect(() => {
    const saved = loadDraft(studentId, quizId);
    setDraft(saved);
    if (saved.finished) void send(saved);
  }, [studentId, quizId, send]);

  useEffect(() => {
    if (state !== "waiting" || !draft) return;
    const retry = () => void send(draft);
    window.addEventListener("online", retry);
    // Some phones never fire "online", so also try every 20 seconds.
    const timer = setInterval(retry, 20_000);
    return () => {
      window.removeEventListener("online", retry);
      clearInterval(timer);
    };
  }, [state, draft, send]);

  const locked = !draft || state === "sending" || state === "waiting";
  const choose = (questionId: number, index: number) => {
    if (!draft) return;
    const next = { ...draft, answers: { ...draft.answers, [questionId]: index } };
    setDraft(next);
    saveDraft(studentId, next);
    if (state === "missing") setState("idle");
  };
  const finish = () => {
    if (!draft) return;
    const gap = questions.find((q) => draft.answers[q.id] === undefined);
    if (gap) {
      setState("missing");
      document.getElementById(`q${gap.id}`)?.scrollIntoView({ block: "center" });
      return;
    }
    const done = { ...draft, finished: true };
    setDraft(done);
    saveDraft(studentId, done);
    void send(done);
  };

  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); finish(); }}>
      {questions.map((q, n) => (
        <fieldset key={q.id} id={`q${q.id}`} disabled={locked} className="card">
          <legend className="float-start mb-3 w-full font-semibold" dir="auto">{n + 1}. {q.prompt}</legend>
          <div className="clear-both grid gap-2">
            {q.options.map((option, i) => (
              <label key={i} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2 font-normal has-checked:border-brand has-checked:bg-tint">
                <input type="radio" name={`q${q.id}`} className="size-5 shrink-0 accent-brand" checked={draft?.answers[q.id] === i} onChange={() => choose(q.id, i)} />
                <span dir="auto">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div aria-live="polite">
        {state === "missing" && <p className="rounded-lg bg-warn-bg p-3 text-warn">{text.missing}</p>}
        {state === "waiting" && <p className="rounded-lg bg-warn-bg p-3 text-warn">{text.waiting}</p>}
        {state === "refused" && <p className="rounded-lg bg-bad-bg p-3 text-bad">{text.refused}</p>}
      </div>
      <button className="btn" disabled={!draft || state === "sending"}>
        {state === "sending" ? text.sending : state === "waiting" ? text.retry : text.send}
      </button>
      <p className="text-sm text-soft">{text.saved}</p>
    </form>
  );
}
