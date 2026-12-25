"use client";

import { useSyncExternalStore } from "react";

/**
 * A small shared value kept on this device, like the rest of the demo, so what one role saves another sees in the
 * same browser. Changes reach every open tab.
 */
export function localStore<T>(key: string, start: () => T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;
  const read = (): T => {
    if (cache !== undefined) return cache;
    if (typeof window === "undefined") return start();
    try { const raw = localStorage.getItem(key); cache = raw ? (JSON.parse(raw) as T) : start(); } catch { cache = start(); }
    return cache!;
  };
  const write = (next: T) => {
    cache = next;
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage off: lasts until reload */ }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => { if (e.key === key) { cache = undefined; l(); } };
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
  };
  const startJson = JSON.stringify(start());
  const use = (): T => JSON.parse(useSyncExternalStore(subscribe, () => JSON.stringify(read()), () => startJson)) as T;
  return { read, write, use, update: (fn: (v: T) => T) => write(fn(read())) };
}
