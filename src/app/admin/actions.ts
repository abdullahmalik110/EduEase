"use server";

import { getDb } from "@/db";
import { num, str } from "@/lib/form";
import { decideApplication, parseDecision } from "@/server/funding";
import { finish, requireRole, withOutcome } from "@/server/session";

export async function decideApplicationAction(form: FormData) {
  const actor = await requireRole("admin");
  const id = num(form, "id") ?? 0;
  await finish(
    () => decideApplication(getDb(), actor, id, parseDecision(str(form, "decision")), str(form, "reason")),
    `/admin/applications/${id}`,
    withOutcome("/admin/applications", { ok: "decided" }),
  );
}
