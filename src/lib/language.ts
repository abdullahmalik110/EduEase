"use client";

import { useSyncExternalStore } from "react";
import { URDU } from "@/data/urdu";
import { useApp } from "./store";

/**
 * English or Urdu for the student app. The choice is kept in this browser only.
 * Other apps stay in English, because officers, schools and employers work from English records.
 */
export type Lang = "en" | "ur";
const KEY = "eduease-lang";
const listeners = new Set<() => void>();

function read(): Lang {
  try {
    return localStorage.getItem(KEY) === "ur" ? "ur" : "en";
  } catch {
    return "en";
  }
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // Private browsing can refuse storage. The choice then lasts until the page reloads.
  }
  memory = lang;
  listeners.forEach((l) => l());
}

let memory: Lang | undefined;
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { memory = undefined; listener(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

/** Fills {name} style gaps. Text with no Urdu yet stays in English, so nothing is ever blank. */
export function translate(lang: Lang, text: string, vars?: Record<string, string | number>) {
  const base = lang === "ur" ? (URDU[text] ?? text) : text;
  return vars ? base.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? "")) : base;
}

/** The language the student picked. Always English outside the student app. */
export function useLang(): Lang {
  const { portal } = useApp();
  const picked = useSyncExternalStore(subscribe, () => memory ?? read(), () => "en" as Lang);
  return portal === "student" ? picked : "en";
}

export function useT() {
  const lang = useLang();
  return (text: string, vars?: Record<string, string | number>) => translate(lang, text, vars);
}
