"use server";

import { getDb } from "@/db";
import { requestConsent } from "@/server/consent";
import { finish, requireRole } from "@/server/session";

export async function requestConsentAction() {
  const actor = await requireRole("student");
  await finish(() => `/student?consentLink=${requestConsent(getDb(), actor)}`, "/student", "/student");
}
