"use server";

import { getDb } from "@/db";
import { num, str } from "@/lib/form";
import { requestConsent } from "@/server/consent";
import { apply } from "@/server/funding";
import { finish, requireRole, withOutcome } from "@/server/session";

export async function requestConsentAction() {
  const actor = await requireRole("student");
  await finish(() => `/student?consentLink=${requestConsent(getDb(), actor)}`, "/student", "/student");
}

export async function applyAction(form: FormData) {
  const actor = await requireRole("student");
  const id = num(form, "schemeId") ?? 0;
  const path = `/student/funding/${id}`;
  await finish(() => apply(getDb(), actor, id, str(form, "statement")), path, withOutcome(path, { ok: "applied" }));
}
