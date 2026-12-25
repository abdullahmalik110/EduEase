"use client";

import { useSyncExternalStore } from "react";

/**
 * A small shared value kept on this device, like the rest of the demo, so what one role saves another sees in the
 * same browser. Changes reach every open tab.
 */
const all: { reset: () => void }[] = [];
/** Every key made with localStore, so a reset reaches stores this page has not loaded yet. */
const KEYS = ["eduease-family-v1", "eduease-routing-v1", "eduease-lectures-v1", "eduease-lecture-scores-v1", "eduease-district-notices-v1"];

/** Back to the start for every store, with the rest of the demo data. */
export function resetLocalStores() {
  try { KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* storage off */ }
  all.forEach((s) => s.reset());
}

export function localStore<T>(key: string, start: () => T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;
  const read = (): T => {
    if (cache !== undefined) return cache;
    if (typeof window === "undefined") return start();
    try { const raw = localStorage.getItem(key); cache = raw ? (JSON.parse(raw) as T) : start(); } catch { cache = start(); }
    return cache!;
  };
  /** False when the browser would not keep it, for example when storage is full. */
  const write = (next: T): boolean => {
    let kept = true;
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { kept = false; }
    cache = next;
    listeners.forEach((l) => l());
    return kept;
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => { if (e.key === key) { cache = undefined; l(); } };
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
  };
  const startJson = JSON.stringify(start());
  const use = (): T => JSON.parse(useSyncExternalStore(subscribe, () => JSON.stringify(read()), () => startJson)) as T;
  const store = { read, write, use, update: (fn: (v: T) => T) => write(fn(read())), reset: () => { write(start()); } };
  all.push(store);
  return store;
}
