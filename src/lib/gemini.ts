/**
 * One call to Google's Gemini API, asking for JSON that fits a schema. Used only on the server.
 * Without GEMINI_API_KEY the call is skipped and the app keeps to its fixed rules.
 */

/** GEMINI_MODEL picks another Gemini model. Anything that is not a Gemini model name is ignored. */
export const GEMINI_MODEL = /^gemini-[\w.-]+$/.test(process.env.GEMINI_MODEL ?? "") ? process.env.GEMINI_MODEL! : "gemini-3.8-flash";

export const geminiKey = () => (process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY ?? "").trim();

export type GeminiResult = { ok: true; json: unknown } | { ok: false; status: number; why: string };

interface Ask { system: string; user: string; schema: object; maxTokens: number; timeoutMs?: number }

export async function askGemini({ system, user, schema, maxTokens, timeoutMs = 18_000 }: Ask): Promise<GeminiResult> {
  const key = geminiKey();
  if (!key) return { ok: false, status: 503, why: "GEMINI_API_KEY is not set" };
  let response: Response;
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: {
          responseMimeType: "application/json", responseJsonSchema: schema, maxOutputTokens: maxTokens, temperature: 0.2,
          // A short labelling job. Gemini 3 thinks at "medium" by default, which made answers too slow; "low" is the lowest every current Flash model takes.
          thinkingConfig: { thinkingLevel: "low" },
        },
      }),
    });
  } catch (error) {
    return { ok: false, status: 502, why: error instanceof Error ? error.message.slice(0, 200) : "network error" };
  }
  if (!response.ok) {
    const why = (await response.text().catch(() => "")).slice(0, 300);
    // A missing or wrong key: the browser then treats the model as not set up.
    const status = response.status === 401 || response.status === 403 ? 503 : response.status === 429 ? 429 : 502;
    return { ok: false, status, why: `${response.status} ${why}` };
  }
  try {
    const data = (await response.json()) as { candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[]; promptFeedback?: { blockReason?: string } };
    const candidate = data.candidates?.[0];
    // A blocked message, a cut-off answer or one that missed the schema is thrown away, and the fixed rules decide alone.
    if (!candidate || candidate.finishReason !== "STOP") return { ok: false, status: 502, why: `stopped: ${data.promptFeedback?.blockReason ?? candidate?.finishReason ?? "no answer"}` };
    const text = (candidate.content?.parts ?? []).map((p) => p.text ?? "").join("");
    return { ok: true, json: JSON.parse(text) };
  } catch (error) {
    return { ok: false, status: 502, why: error instanceof Error ? error.message.slice(0, 200) : "bad answer" };
  }
}
