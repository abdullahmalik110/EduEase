import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DB } from "@/db";
import { helpMessages, helpRequests } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { mockAnswer } from "@/lib/mock-assistant";
import { redact } from "@/lib/redact";
import { askAssistant } from "@/server/assistant";
import { answerRequest, ask, contactPerson, conversation, openRequests, QUESTIONS_PER_DAY } from "@/server/help";
import { actor, demoDb, errorCode } from "./helpers";

let db: DB;
beforeEach(() => {
  db = demoDb();
  vi.stubEnv("ANTHROPIC_API_KEY", "");
});
afterEach(() => vi.unstubAllEnvs());

describe("assistant", () => {
  it("answers without an API key, in the reader's language", async () => {
    const ayesha = actor(db, "student", "student");
    await ask(db, ayesha, "How do I get a scholarship?", "en");
    await ask(db, ayesha, "وظیفہ کیسے ملے گا؟", "ur");
    const said = conversation(db, ayesha.id);
    expect(said.map((m) => m.author)).toEqual(["user", "mock", "user", "mock"]);
    expect(said[1]!.body).toContain("Open Funding");
    expect(said[3]!.body).toContain("مالی مدد");
  });
  it("puts safety first and points to a person when unsure", () => {
    expect(mockAnswer("My teacher hit me because of my result", "en")).toContain("adult you trust");
    expect(mockAnswer("What is the weather?", "en")).toContain("Contact a person");
  });
  it("sends no name, phone, ID or email outside", async () => {
    const seen: unknown[] = [];
    await ask(db, actor(db, "student", "student"), "I am Ayesha Khan, 0300-1234567, 35202-1234567-1, a@b.pk. Help in class 6?", "en", async (q) => {
      seen.push(q);
      return { author: "ai", body: "ok" };
    });
    const sent = JSON.stringify(seen);
    expect(sent).not.toMatch(/Ayesha|Khan|1234567|a@b/);
    expect(seen).toMatchObject([{ role: "student", classLevel: 6, locale: "en" }]);
  });
  it("keeps ordinary sums and words when removing details", () => {
    expect(redact("What is 25% of 80? And 12 + 30?", ["Ali"])).toBe("What is 25% of 80? And 12 + 30?");
    expect(redact("Alive or not", ["Ali"])).toBe("Alive or not");
    expect(redact("نمبر ۰۳۰۰۱۲۳۴۵۶۷", [])).toBe("نمبر [removed]");
  });
  it("falls back to a fixed reply when the AI service fails", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    vi.stubEnv("ANTHROPIC_BASE_URL", "http://127.0.0.1:9");
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await askAssistant({ question: "quiz?", locale: "en", role: "student", classLevel: 5 })).author).toBe("mock");
  });
  it("stops after the daily limit", async () => {
    const me = actor(db, "student", "student");
    db.insert(helpMessages).values(Array.from({ length: QUESTIONS_PER_DAY }, () => ({ userId: me.id, author: "user" as const, body: "x" }))).run();
    await expect(ask(db, me, "One more", "en")).rejects.toThrow(AppError);
  });
});

describe("contact a person", () => {
  it("reaches the admin, who answers once", () => {
    const me = actor(db, "student", "student");
    const admin = actor(db, "admin", "admin");
    contactPerson(db, me, "My maths mark looks wrong.");
    const [open] = openRequests(db, admin);
    expect(open).toMatchObject({ name: "Ayesha Khan", classLevel: 6 });
    answerRequest(db, admin, open!.request.id, "We will check.");
    expect(openRequests(db, admin)).toEqual([]);
    expect(db.select().from(helpRequests).where(eq(helpRequests.userId, me.id)).get()!.reply).toBe("We will check.");
    expect(errorCode(() => answerRequest(db, admin, open!.request.id, "Again"))).toBe("alreadyDecided");
  });
});
