import { useSyncExternalStore } from "react";

/** How the companion feels about the last thing that happened. "hush" closes its eyes while something private is typed. */
export type Mood = "idle" | "notice" | "happy" | "excited" | "curious" | "caring" | "hush";
interface Feeling { mood: Mood; /** Goes up with each reaction, so the same mood can play twice. */ count: number }

const LASTS: Record<Mood, number> = { idle: 0, notice: 350, happy: 1300, excited: 1900, curious: 1300, caring: 2200, hush: 0 };
const IDLE: Feeling = { mood: "idle", count: 0 };

let feeling = IDLE;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

export function react(mood: Mood) {
  clearTimeout(timer);
  feeling = { mood, count: feeling.count + 1 };
  listeners.forEach((l) => l());
  if (LASTS[mood] > 0) timer = setTimeout(() => react(isPrivate(document.activeElement) ? "hush" : "idle"), LASTS[mood]);
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useFeeling = () => useSyncExternalStore(subscribe, () => feeling, () => IDLE);

const isPrivate = (el: Element | null) => !!el?.closest("[data-private]");

/** A data-mood on the element or around it wins. Otherwise moving about makes it curious and pressing things makes it happy. */
export function moodFor(target: Element): Mood {
  const named = target.closest<HTMLElement>("[data-mood]")?.dataset.mood as Mood | undefined;
  const control = target.closest("button, a, label, input, select, textarea, [role='button']");
  if (!control) return "notice";
  if (isPrivate(control)) return "hush";
  if (named) return named;
  return control.closest("nav") || control.matches("[aria-pressed], [aria-expanded], select, input, textarea") ? "curious" : "happy";
}

export interface Point { x: number; y: number }
/** Touch has no resting pointer, so the look returns to the middle after a while. */
const TOUCH_REST = 2600;

/** One set of listeners for every face on the page. Calls back with a place to look at, or nothing to look ahead. */
const watchers = new Set<(at: Point | undefined) => void>();
let stop: (() => void) | undefined;

function start() {
  let frame = 0;
  let rest: ReturnType<typeof setTimeout> | undefined;
  const look = (at: Point | undefined) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => watchers.forEach((w) => w(at)));
  };
  const onPointer = (e: PointerEvent) => {
    clearTimeout(rest);
    look({ x: e.clientX, y: e.clientY });
    if (e.pointerType !== "mouse") rest = setTimeout(() => look(undefined), TOUCH_REST);
  };
  // A finger also "leaves" when it lifts. Only a mouse that left the window ends the look at once.
  const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") look(undefined); };
  // People who use a keyboard are followed too.
  const onFocus = (e: Event) => {
    const el = e.target as HTMLElement;
    if (isPrivate(el)) return react("hush");
    if (feeling.mood === "hush") react("idle");
    if (!el.matches(":focus-visible")) return;
    const box = el.getBoundingClientRect();
    clearTimeout(rest);
    look({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };
  const onBlur = () => { if (feeling.mood === "hush") react("idle"); };
  const onClick = (e: MouseEvent) => { if (e.target instanceof Element) react(moodFor(e.target)); };
  const passive = { passive: true };
  window.addEventListener("pointermove", onPointer, passive);
  window.addEventListener("pointerdown", onPointer, passive);
  document.documentElement.addEventListener("pointerleave", onLeave);
  document.addEventListener("focusin", onFocus);
  document.addEventListener("focusout", onBlur);
  // Capture, so a press still counts when the button removes itself.
  document.addEventListener("click", onClick, true);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(rest);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("pointerdown", onPointer);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("focusin", onFocus);
    document.removeEventListener("focusout", onBlur);
    document.removeEventListener("click", onClick, true);
  };
}

export function watchPointer(watcher: (at: Point | undefined) => void) {
  watchers.add(watcher);
  stop ??= start();
  return () => {
    watchers.delete(watcher);
    if (watchers.size === 0) { stop?.(); stop = undefined; }
  };
}

/** Where to look, from -1 to 1 on each axis. Nearby things turn the eyes gently, far ones fully. */
export function gaze(from: Point, to: Point, reach = 260): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const far = Math.hypot(dx, dy);
  if (far === 0) return { x: 0, y: 0 };
  const pull = Math.min(1, far / reach);
  return { x: (dx / far) * pull, y: (dy / far) * pull };
}
