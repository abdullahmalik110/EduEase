import { afterEach, describe, expect, it, vi } from "vitest";
import { askGemini } from "@/lib/gemini";

describe("Gemini call", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
  it("asks for JSON with low thinking, and reads the answer", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: '{"text":"hi {name}"}' }] } }] })));
    vi.stubGlobal("fetch", fetchMock);
    const result = await askGemini({ system: "s", user: "u", schema: { type: "object" }, maxTokens: 100 });
    expect(result).toEqual({ ok: true, json: { text: "hi {name}" } });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain(":generateContent");
    const body = JSON.parse(String(init.body));
    expect(body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: "low" });
    expect(body.generationConfig.responseMimeType).toBe("application/json");
  });
  it("treats a missing key as not set up, and a cut-off answer as no answer", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(await askGemini({ system: "s", user: "u", schema: {}, maxTokens: 1 })).toMatchObject({ ok: false, status: 503 });
    vi.stubEnv("GEMINI_API_KEY", "k");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [] } }] }))));
    expect(await askGemini({ system: "s", user: "u", schema: {}, maxTokens: 1 })).toMatchObject({ ok: false, status: 502 });
  });
});
