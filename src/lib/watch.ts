import type { WatchEvent, WatchKind } from "./types";

/** What the camera, microphone and browser report at one moment. */
export interface Observation {
  /** Milliseconds since the quiz began. */
  at: number;
  faces: number;
  away: boolean;
  phone: boolean;
  voice: boolean;
}

/** How long a sign must last before it counts, and how much it counts. */
const HOLD: Record<"noface" | "people" | "phone" | "away" | "voice", number> = {
  noface: 2500, people: 1200, phone: 900, away: 3000, voice: 1600,
};
/** Clear signs count as one warning. Signs that are often innocent count as half. */
export const WEIGHT: Record<WatchKind, number> = {
  left: 1, fullscreen: 1, camera: 1, microphone: 1, noface: 1, people: 1, phone: 1, screen: 1, away: 0.5, voice: 0.5, copy: 0.5, fast: 0,
};
/** At this many warnings the quiz stops and a teacher decides. */
export const WARNING_LIMIT = 3;
/** A sign that goes on this long counts again. */
const REPEAT = 10_000;
/** A short gap does not reset a sign, because detectors flicker. */
const GAP = 700;

export const WATCH_TEXT: Record<WatchKind, { now: string; log: string }> = {
  left: { now: "You left the quiz page. Stay here until you finish.", log: "Left the quiz page" },
  fullscreen: { now: "Full screen was closed. Open it again to go on.", log: "Closed full screen" },
  camera: { now: "The camera stopped. Turn it on again.", log: "Camera stopped" },
  microphone: { now: "The microphone stopped. Turn it on again.", log: "Microphone stopped" },
  noface: { now: "I can't see you. Sit in front of the camera.", log: "Face not in view" },
  people: { now: "Someone else is in view. You need to be alone.", log: "Another person in view" },
  phone: { now: "I can see a phone. Put it away.", log: "Phone in view" },
  away: { now: "Look at the screen, please.", log: "Looked away" },
  voice: { now: "I can hear talking. Find a quiet place.", log: "Talking heard" },
  copy: { now: "Copying and screenshots are off during the quiz.", log: "Tried to copy, print or capture" },
  screen: { now: "A second screen is connected. Unplug it.", log: "Second screen connected" },
  fast: { now: "", log: "Answered in under two seconds" },
};

export const warnings = (events: WatchEvent[]) => events.reduce((sum, e) => sum + e.weight, 0);

/** Turns a stream of observations into events. It keeps no pictures or sound. */
export function createJudge() {
  const state = new Map<string, { since: number; seen: number; fired: number }>();
  return (o: Observation): WatchKind[] => {
    const signs = { noface: o.faces === 0, people: o.faces > 1, phone: o.phone, away: o.faces === 1 && o.away, voice: o.voice };
    const out: WatchKind[] = [];
    for (const [key, on] of Object.entries(signs) as [keyof typeof HOLD, boolean][]) {
      const s = state.get(key);
      if (!on) {
        if (s && o.at - s.seen > GAP) state.delete(key);
        continue;
      }
      if (!s) { state.set(key, { since: o.at, seen: o.at, fired: -Infinity }); continue; }
      s.seen = o.at;
      if (o.at - s.since >= HOLD[key] && o.at - s.fired >= REPEAT) { s.fired = o.at; out.push(key); }
    }
    return out;
  };
}
