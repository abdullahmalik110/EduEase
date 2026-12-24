"use server";

import { getLocale } from "next-intl/server";
import { getDb } from "@/db";
import { str } from "@/lib/form";
import { ask, contactPerson } from "@/server/help";
import { finish, requireRole } from "@/server/session";

export async function askAction(form: FormData) {
  const actor = await requireRole("student", "teacher");
  const locale = await getLocale();
  await finish(() => ask(getDb(), actor, str(form, "question"), locale), "/help", "/help#latest");
}

export async function contactAction(form: FormData) {
  const actor = await requireRole("student", "teacher");
  await finish(() => contactPerson(getDb(), actor, str(form, "message")), "/help", "/help?ok=helpSent");
}
