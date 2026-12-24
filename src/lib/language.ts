"use client";

import { useSyncExternalStore } from "react";
import { URDU } from "@/data/urdu";

/**
 * English or Urdu, for every role. The choice is kept on this device and shared by every role opened in it.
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

/** The language picked in Settings. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, () => memory ?? read(), () => "en" as Lang);
}

export function useT() {
  const lang = useLang();
  return (text: string, vars?: Record<string, string | number>) => translate(lang, text, vars);
}
