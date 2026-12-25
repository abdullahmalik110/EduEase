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

/**
 * A check for whoever deploys the app: lists the Gemini models the key can use and times one tiny answer.
 * It never shows the key, and it sends no student text.
 */
export async function checkGemini() {
  const key = geminiKey();
  if (!key) return { keySet: false, model: GEMINI_MODEL };
  const timed = async (url: string, init: RequestInit, ms: number) => {
    const start = Date.now();
    try {
      const r = await fetch(url, { ...init, headers: { ...(init.headers ?? {}), "x-goog-api-key": key }, signal: AbortSignal.timeout(ms) });
      const text = await r.text();
      return { status: r.status, ms: Date.now() - start, text };
    } catch (error) {
      return { status: 0, ms: Date.now() - start, text: error instanceof Error ? error.message : "failed" };
    }
  };
  const base = "https://generativelanguage.googleapis.com/v1beta";
  const list = await timed(`${base}/models?pageSize=200`, {}, 8000);
  let models: string[] = [];
  try { models = ((JSON.parse(list.text) as { models?: { name: string }[] }).models ?? []).map((m) => m.name.replace("models/", "")).filter((n) => n.startsWith("gemini")); } catch { /* not JSON */ }
  const answer = await timed(`${base}/models/${GEMINI_MODEL}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: "Reply with the word ok." }] }], generationConfig: { maxOutputTokens: 200, thinkingConfig: { thinkingLevel: "low" } } }),
  }, 20_000);
  let finish: string | undefined;
  try { finish = (JSON.parse(answer.text) as { candidates?: { finishReason?: string }[] }).candidates?.[0]?.finishReason; } catch { /* not JSON */ }
  return {
    keySet: true, model: GEMINI_MODEL,
    list: { status: list.status, ms: list.ms, modelListed: models.includes(GEMINI_MODEL), flashModels: models.filter((m) => m.includes("flash")).slice(0, 20), error: list.status === 200 ? undefined : list.text.slice(0, 300) },
    answer: { status: answer.status, ms: answer.ms, finish, error: answer.status === 200 ? undefined : answer.text.slice(0, 300) },
  };
}
