"use client";

import { MessageSquareText } from "lucide-react";
import { formatAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { Pill } from "../ui/Pill";

/** Every text the school or EduEase sent about this child, newest first. In the demo nothing is really sent. */
export function MessagesView() {
  const { state, student } = useApp();
  const now = useNow();
  const mine = state.outbox.filter((m) => m.studentId === student.id || m.personId === student.id);
  return (
    <>
      <Heading title="Messages">Texts the school sent you about {student.name.split(" ")[0]}, and alerts EduEase sends by itself.</Heading>
      {mine.length === 0 && <p className="glass mt-6 max-w-2xl rounded-[28px] p-6 text-soft">No messages yet. When a teacher writes to you, or your child misses school, it shows here.</p>}
      <Stagger className="mt-6 grid max-w-3xl gap-4">
        {mine.map((m) => (
          <Glass key={m.id}>
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 font-bold"><MessageSquareText size={18} className="text-leaf" aria-hidden />{m.by}</p><Pill tone={m.kind === "alert" ? "rose" : "plain"}>{m.kind === "alert" ? "Alert" : "From a teacher"}</Pill></div>
            <p className="mt-2 text-[15px]" dir="auto">{m.text}</p>
            <p className="mt-1 text-sm text-soft">{formatAgo(m.at, now)}</p>
          </Glass>
        ))}
      </Stagger>
    </>
  );
}
