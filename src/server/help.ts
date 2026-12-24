import { and, asc, count, desc, eq, gt } from "drizzle-orm";
import type { DB } from "@/db";
import { helpMessages, helpRequests, students, users } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { redact } from "@/lib/redact";
import { askAssistant, type AssistantReply, type AssistantQuestion } from "./assistant";
import { audit } from "./audit";
import type { AdminActor, StudentActor, TeacherActor } from "./auth";
import { TEXT_MAX } from "./funding";

export const QUESTION_MAX = 500;
export const QUESTIONS_PER_DAY = 40;
type Asker = StudentActor | TeacherActor;

function checkText(text: string, max: number) {
  const clean = text.trim();
  if (!clean) throw new AppError("missingFields");
  if (clean.length > max) throw new AppError("tooLong");
  return clean;
}

export async function ask(
  db: DB,
  actor: Asker,
  text: string,
  locale: string,
  assistant: (q: AssistantQuestion) => Promise<AssistantReply> = askAssistant,
) {
  const question = checkText(text, QUESTION_MAX);
  const since = new Date(Date.now() - 86_400_000);
  const used = db
    .select({ n: count() })
    .from(helpMessages)
    .where(and(eq(helpMessages.userId, actor.id), eq(helpMessages.author, "user"), gt(helpMessages.createdAt, since)))
    .get()!.n;
  if (used >= QUESTIONS_PER_DAY) throw new AppError("tooManyQuestions");

  db.insert(helpMessages).values({ userId: actor.id, author: "user", body: question }).run();
  const reply = await assistant({
    question: redact(question, [actor.name]),
    locale,
    role: actor.role,
    classLevel: actor.role === "student" ? actor.classLevel : null,
  });
  db.insert(helpMessages).values({ userId: actor.id, ...reply }).run();
}

export const conversation = (db: DB, userId: number) =>
  db.select().from(helpMessages).where(eq(helpMessages.userId, userId)).orderBy(desc(helpMessages.id)).limit(12).all().reverse();

export function contactPerson(db: DB, actor: Asker, text: string) {
  db.insert(helpRequests).values({ userId: actor.id, message: checkText(text, TEXT_MAX) }).run();
}

export const myRequests = (db: DB, userId: number) =>
  db.select().from(helpRequests).where(eq(helpRequests.userId, userId)).orderBy(desc(helpRequests.id)).limit(10).all();

export const openRequests = (db: DB, _admin: AdminActor) =>
  db
    .select({ request: helpRequests, name: users.name, role: users.role, classLevel: students.classLevel })
    .from(helpRequests)
    .innerJoin(users, eq(users.id, helpRequests.userId))
    .leftJoin(students, eq(students.userId, users.id))
    .where(eq(helpRequests.status, "open"))
    .orderBy(asc(helpRequests.id))
    .all();

export function answerRequest(db: DB, admin: AdminActor, id: number, text: string) {
  const reply = checkText(text, TEXT_MAX);
  db.transaction((tx) => {
    const changed = tx
      .update(helpRequests)
      .set({ status: "answered", reply, answeredBy: admin.id, answeredAt: new Date() })
      .where(and(eq(helpRequests.id, id), eq(helpRequests.status, "open")))
      .run();
    if (changed.changes === 0) throw new AppError("alreadyDecided");
    // The reply itself stays out of the log: it can be about something private.
    audit(tx, { actor: admin, action: "help.answered", entity: "help", entityId: id });
  });
}
