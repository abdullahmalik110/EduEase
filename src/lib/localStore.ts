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
  return { read, write, use, update: (fn: (v: T) => T) => write(fn(read())) };
}
