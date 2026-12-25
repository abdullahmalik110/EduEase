"use client";

import { Languages } from "lucide-react";
import { setLang, useLang } from "@/lib/language";

/** One tap between English and Urdu, in every role's top bar. The same choice is in Settings. */
export function LangToggle() {
  const lang = useLang();
  const next = lang === "ur" ? "en" : "ur";
  return (
    <button type="button" onClick={() => setLang(next)} lang={next} aria-label={lang === "ur" ? "Switch to English" : "اردو میں دیکھیں"}
      className="liquid-clear flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-leaf-deep">
      <Languages size={15} aria-hidden className="max-[379px]:hidden" />{lang === "ur" ? "English" : "اردو"}
    </button>
  );
}
