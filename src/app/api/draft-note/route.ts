import { CONCERNS } from "@/lib/guardian";
import { askGemini } from "@/lib/gemini";
import { rateLimiter } from "@/lib/rateLimit";

/**
 * Drafts a short text from a teacher to a guardian. The model gets no name, mark or number, only what the teacher
 * is concerned about. The teacher reads, edits and approves every note before it goes.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowed = rateLimiter(30, 10 * 60_000);

const SYSTEM = `You draft one short text message from a class teacher in a government school in Punjab, Pakistan, to a student's parent or guardian.
Write it warmly and respectfully, in plain words a parent with little schooling can follow. Never blame the child or the family.
Say what the school noticed, in general words only, and invite the guardian to visit the school or call this week.
Write "{name}" exactly where the child's first name goes, at least once. Do not invent any name, mark, date, number, fee or promise.
Keep it under 320 characters. No greeting card language, no emoji.`;

const SCHEMA = { type: "object", properties: { text: { type: "string" } }, required: ["text"], additionalProperties: false } as const;

const WHAT: Record<string, string> = {
  "low-average": "recent test results are lower than we would like",
  "weak-subject": "finding one subject hard",
  drop: "the last test was lower than usual",
  absent: "absent today",
  late: "came late today",
};

const none = (status: number) => Response.json({ text: null }, { status });

export async function POST(request: Request) {
  if (!allowed(request)) return none(429);
  let lang: "ur" | "en";
  let concerns: string[];
  let subject: string | undefined;
  try {
    const body = (await request.json()) as { lang?: unknown; concerns?: unknown; subject?: unknown };
    lang = body.lang === "en" ? "en" : "ur";
    concerns = Array.isArray(body.concerns) ? body.concerns.filter((c): c is string => typeof c === "string" && (CONCERNS as readonly string[]).includes(c)).slice(0, 5) : [];
    // A subject name only: letters and spaces, nothing that could carry a name or an instruction.
    subject = typeof body.subject === "string" && /^[A-Za-z ]{2,24}$/.test(body.subject) ? body.subject : undefined;
  } catch {
    return none(400);
  }

  const asked = [
    `Language: ${lang === "ur" ? "Urdu in Urdu script" : "simple English"}.`,
    `What the school noticed: ${concerns.length ? concerns.map((c) => WHAT[c]).join("; ") : "nothing specific, a general check-in"}.`,
    subject ? `The subject: ${subject}.` : "",
  ].join("\n");

  const result = await askGemini({ system: SYSTEM, user: asked, schema: SCHEMA, maxTokens: 3000 });
  if (!result.ok) return none(result.status);
  const text = String((result.json as { text?: unknown } | null)?.text ?? "").trim();
  // A draft without the name gap, or too long for a text, is thrown away and the fixed draft stays.
  if (!text.includes("{name}") || text.length > 400) return none(502);
  return Response.json({ text });
}
