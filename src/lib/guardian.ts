import type { Watch } from "./insights";

/** What a teacher may tell a guardian about, by key. Marks and numbers stay out of a text message. */
export const CONCERNS = ["low-average", "weak-subject", "drop", "absent", "late"] as const;
export type Concern = (typeof CONCERNS)[number];
export type NoteLang = "ur" | "en";

export function concernsOf(w: Watch): { concerns: Concern[]; subject?: string } {
  const concerns: Concern[] = [];
  if (w.average !== undefined && w.average < 70) concerns.push("low-average");
  if (w.weakest && w.weakest.average < 60) concerns.push("weak-subject");
  if (w.drop) concerns.push("drop");
  if (w.presence === "absent") concerns.push("absent");
  if (w.presence === "late") concerns.push("late");
  return { concerns, subject: concerns.includes("weak-subject") ? w.weakest?.subject : undefined };
}

const PHRASES: Record<NoteLang, Record<Concern, (subject?: string) => string>> = {
  en: {
    "low-average": () => "has found the recent tests hard",
    "weak-subject": (s) => `needs some extra help in ${s ?? "one subject"}`,
    drop: () => "did less well than usual in the last test",
    absent: () => "was not at school today",
    late: () => "came late today",
  },
  ur: {
    "low-average": () => "کو حالیہ ٹیسٹ مشکل لگے ہیں",
    "weak-subject": (s) => `کو ${s ?? "ایک مضمون"} میں کچھ اضافی مدد کی ضرورت ہے`,
    drop: () => "کا پچھلا ٹیسٹ معمول سے کم رہا",
    absent: () => "آج اسکول نہیں آیا/آئی",
    late: () => "آج دیر سے آیا/آئی",
  },
};

/**
 * A note written from fixed phrases, so a teacher always has a draft even without the language model.
 * {name} stands for the student's first name and is filled in only in the browser.
 */
export function templateNote(lang: NoteLang, concerns: Concern[], subject?: string, teacher = "") {
  const parts = concerns.map((c) => PHRASES[lang][c](subject));
  if (lang === "ur") {
    const said = parts.length ? parts.join("، اور ") : "کے بارے میں آپ سے بات کرنی ہے";
    return `السلام علیکم۔ {name} ${said}۔ ہم مل کر مدد کرنا چاہتے ہیں۔ براہ کرم اس ہفتے اسکول آئیں یا فون کریں۔ ${teacher}`.trim();
  }
  const said = parts.length ? parts.join(", and ") : "is someone we would like to talk to you about";
  return `Assalam o Alaikum. {name} ${said}. We would like to help together. Please visit the school or call this week. ${teacher}`.trim();
}

export const fillName = (text: string, name: string) => text.replaceAll("{name}", name);

/** Asks the language model for a warmer draft. It gets no name, mark or number: only the concern keys and a subject. */
export async function draftWithModel(lang: NoteLang, concerns: Concern[], subject?: string): Promise<string | undefined> {
  if (typeof fetch !== "function") return undefined;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 20_000);
  try {
    const response = await fetch("/api/draft-note", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang, concerns, subject }), signal: stop.signal,
    });
    if (!response.ok) return undefined;
    const body = (await response.json()) as { text?: unknown };
    return typeof body.text === "string" && body.text.includes("{name}") ? body.text : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}
