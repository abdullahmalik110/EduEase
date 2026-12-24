"use server";

import { getDb } from "@/db";
import { num, str } from "@/lib/form";
import { decideApplication, parseDecision } from "@/server/funding";
import { answerRequest } from "@/server/help";
import { finish, requireRole, withOutcome } from "@/server/session";
import { decideVerification } from "@/server/verification";

export async function decideApplicationAction(form: FormData) {
  const actor = await requireRole("admin");
  const id = num(form, "id") ?? 0;
  await finish(
    () => decideApplication(getDb(), actor, id, parseDecision(str(form, "decision")), str(form, "reason")),
    `/admin/applications/${id}`,
    withOutcome("/admin/applications", { ok: "decided" }),
  );
}

export async function decideVerificationAction(form: FormData) {
  const actor = await requireRole("admin");
  await finish(
    () => decideVerification(getDb(), actor, num(form, "id") ?? 0, parseDecision(str(form, "decision")), str(form, "reason")),
    "/admin",
    withOutcome("/admin", { ok: "decided" }),
  );
}

export async function answerHelpAction(form: FormData) {
  const actor = await requireRole("admin");
  await finish(
    () => answerRequest(getDb(), actor, num(form, "id") ?? 0, str(form, "reply")),
    "/admin/help",
    withOutcome("/admin/help", { ok: "answered" }),
  );
}
