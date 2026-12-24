import { getDb } from "@/db";
import { AppError } from "@/lib/errors";
import { parseAttempt, submitAttempt } from "@/server/quizzes";
import { getActor } from "@/server/session";

/** A plain endpoint rather than a form action, so the phone can resend after a dropped connection. */
export async function POST(request: Request) {
  const actor = await getActor();
  if (!actor) return Response.json({ error: "notAllowed" }, { status: 401 });
  if (actor.role !== "student") return Response.json({ error: "notAllowed" }, { status: 403 });
  // Browsers cannot send this type from another site without permission.
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return Response.json({ error: "missingFields" }, { status: 415 });
  try {
    const body = await request.json().catch(() => null);
    return Response.json({ id: submitAttempt(getDb(), actor, parseAttempt(body)) });
  } catch (error) {
    if (error instanceof AppError) return Response.json({ error: error.code }, { status: 400 });
    throw error;
  }
}
