"use client";

import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { SUGGESTIONS } from "@/data/mockData";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID } from "../ui/motion";

export function AskBar({ onSent }: { onSent?: () => void }) {
  const { ask, thinking } = useApp();
  const t = useT();
  const [text, setText] = useState("");
  const id = useId();

  function send(value: string) {
    const clean = value.trim();
    if (!clean) return;
    setText("");
    onSent?.();
    void ask({ text: clean });
  }
  const submit = (e: FormEvent) => { e.preventDefault(); send(text); };

  return (
    <div className="w-full">
      <form onSubmit={submit} className="glass flex items-center gap-2 rounded-[32px] bg-white/85! p-2 pl-5 focus-within:ring-3 focus-within:ring-leaf/35">
        <label htmlFor={id} className="sr-only">Tell EduEase what you need, in English, Urdu or Roman Urdu</label>
        <input id={id} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} autoComplete="off" placeholder={t(thinking ? "Reading your message" : "Tell me what you need, in English or Urdu")} className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-soft" />
        <LiquidButton type="submit" aria-label="Send" disabled={!text.trim() || thinking} className="size-12 px-0!"><ArrowUp size={20} strokeWidth={2.6} aria-hidden /></LiquidButton>
      </form>
      <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Examples">
        {SUGGESTIONS.map((s) => (
          <li key={s}><motion.button type="button" whileHover={{ scale: 1.03 }} whileTap={{ scaleX: 1.04, scaleY: 0.94 }} transition={LIQUID} onClick={() => send(s)} className="glass-inset min-h-11 rounded-3xl bg-white/70! px-4 py-2 text-left text-sm font-medium">{s}</motion.button></li>
        ))}
      </ul>
    </div>
  );
}
