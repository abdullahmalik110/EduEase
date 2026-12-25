import type { HardshipReason, Triage } from "./types";

/**
 * What the language model understood from a student's message.
 * The model only reads and labels. It never decides on money, and the fixed rules still run beside it.
 */
export interface ModelReading {
  reasons: HardshipReason[];
  wants: Triage["wants"];
  statedClass?: number;
  safety: boolean;
  /** The language the student wrote in, such as "Roman Urdu" or "Urdu". */
  language: string;
  /** One plain English sentence for the reviewer. It never repeats a name, number or private detail. */
  summary: string;
  /** Exact phrases from the message that reveal a private hardship, so they can be hidden too. */
  sensitive: string[];
  /** Whether the message is about studies and EduEase, only a greeting, or something else. */
  topic: Topic;
}

export type Topic = "education" | "greeting" | "other";
export const TOPICS: Topic[] = ["education", "greeting", "other"];

export const HARDSHIP_REASONS: HardshipReason[] = ["guardian-loss", "child-labour", "income-shock", "illness"];
export const WANT_KINDS: Triage["wants"] = ["support", "scholarships", "job", "career", "quiz", "complaint"];

/** The downloadable one-file demo has no server, so it keeps to the fixed rules. */
const ONE_FILE = process.env.NEXT_PUBLIC_ONE_FILE === "1";
const WAIT_MS = 20_000;

/** Keeps only the fields and values the app knows, whatever comes back. */
export function cleanReading(raw: unknown): ModelReading | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const statedClass = typeof r.statedClass === "number" && Number.isInteger(r.statedClass) && r.statedClass >= 1 && r.statedClass <= 16 ? r.statedClass : undefined;
  return {
    reasons: list(r.reasons).filter((x): x is HardshipReason => (HARDSHIP_REASONS as string[]).includes(x)),
    wants: list(r.wants).filter((x): x is Triage["wants"][number] => (WANT_KINDS as string[]).includes(x)),
    statedClass,
    safety: r.safety === true,
    language: typeof r.language === "string" ? r.language.slice(0, 30) : "Unknown",
    summary: typeof r.summary === "string" ? r.summary.slice(0, 240) : "",
    sensitive: list(r.sensitive).map((s) => s.trim()).filter((s) => s.length >= 3 && s.length <= 120).slice(0, 8),
    topic: (TOPICS as unknown[]).includes(r.topic) ? (r.topic as Topic) : "education",
  };
}

/**
 * Asks the app's own server to have the language model read a message that is already masked.
 * Gives no reading when the network is down or the answer is late, and the fixed rules then decide alone.
 * `asked` is false when no model is set up at all, so the trace doesn't report a failure that isn't one.
 */
export async function readWithModel(masked: string): Promise<{ reading?: ModelReading; asked: boolean }> {
  if (ONE_FILE || typeof fetch !== "function") return { asked: false };
  // With no connection the fixed rules answer at once, instead of waiting for a request that can't go.
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { asked: false };
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), WAIT_MS);
  try {
    const response = await fetch("/api/understand", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: masked }),
      signal: stop.signal,
    });
    // 503 means the server has no model credentials.
    if (response.status === 503) return { asked: false };
    if (!response.ok) return { asked: true };
    const body = (await response.json()) as { reading?: unknown };
    return { reading: cleanReading(body.reading), asked: true };
  } catch {
    return { asked: true };
  } finally {
    clearTimeout(timer);
  }
}

/** Hides the student's own name, in any case, before a message leaves the browser. */
export function hideName(text: string, name: string) {
  let out = text;
  for (const part of name.split(/\s+/).filter((p) => p.length > 2)) {
    out = out.replace(new RegExp(`\\b${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), "[name hidden]");
  }
  return out;
}
