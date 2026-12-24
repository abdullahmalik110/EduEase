"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { str, num } from "@/lib/form";
import { isLocale } from "@/lib/l10n";
import { demoAccount, demoLoginsOn } from "@/lib/demo";
import { endSession, login, registerTeacher, startSession } from "@/server/auth";
import { answerConsent } from "@/server/consent";
import { finish, getActor, SESSION_COOKIE, setSessionCookie } from "@/server/session";

export async function loginAction(form: FormData) {
  await finish(
    async () => {
      const { token, expiresAt } = login(getDb(), str(form, "email"), String(form.get("password") ?? ""));
      await setSessionCookie(token, expiresAt);
    },
    "/",
    "/",
  );
}

export async function demoLoginAction(form: FormData) {
  const account = demoLoginsOn() ? demoAccount(str(form, "account")) : undefined;
  if (!account) redirect("/");
  await finish(
    async () => {
      const { token, expiresAt } = login(getDb(), account.email, account.password);
      await setSessionCookie(token, expiresAt);
    },
    "/",
    `/${account.role}`,
  );
}

export async function logoutAction() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) endSession(getDb(), token);
  jar.delete(SESSION_COOKIE);
  redirect("/?bye=1");
}

export async function registerAction(form: FormData) {
  if (await getActor()) redirect("/");
  const isNew = str(form, "school") === "new";
  await finish(
    async () => {
      const userId = registerTeacher(getDb(), {
        name: str(form, "name"),
        email: str(form, "email"),
        password: String(form.get("password") ?? ""),
        schoolId: isNew ? null : num(form, "school"),
        newSchool: isNew
          ? {
              name: str(form, "schoolName"),
              registrationNo: str(form, "registrationNo"),
              regionId: num(form, "regionId") ?? 0,
            }
          : null,
      });
      const { token, expiresAt } = startSession(getDb(), userId);
      await setSessionCookie(token, expiresAt);
    },
    "/register",
    "/teacher",
  );
}

export async function answerConsentAction(form: FormData) {
  const token = str(form, "token");
  const agree = str(form, "answer") === "yes";
  await finish(
    () => answerConsent(getDb(), token, agree, agree ? num(form, "familyIncome") : null),
    `/consent/${encodeURIComponent(token)}`,
    `/consent/done?answer=${agree ? "yes" : "no"}`,
  );
}

export async function setLocaleAction(form: FormData) {
  const locale = str(form, "locale");
  if (isLocale(locale)) (await cookies()).set("locale", locale, { path: "/", maxAge: 31_536_000, sameSite: "lax" });
  const from = (await headers()).get("referer");
  const url = from ? new URL(from) : null;
  redirect(url ? url.pathname + url.search : "/");
}
