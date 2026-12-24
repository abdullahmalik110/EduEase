"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { sendDraft, waitingDrafts } from "@/lib/quiz-outbox";

/** Sends quizzes that were finished offline when the student returns to the quiz list. */
export function QuizResend({ studentId, text }: { studentId: number; text: string }) {
  const router = useRouter();
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    const flush = async () => {
      let sent = false;
      for (const draft of waitingDrafts(studentId)) sent = typeof (await sendDraft(studentId, draft)) === "object" || sent;
      setWaiting(waitingDrafts(studentId).length > 0);
      if (sent) router.refresh();
    };
    void flush();
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, [studentId, router]);
  return waiting ? <p role="status" className="rounded-lg bg-warn-bg p-3 text-warn">{text}</p> : null;
}
