import "server-only";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/db";
import type { Role } from "@/db/schema";
import { AppError, type ErrorCode } from "@/lib/errors";
import { actorFromToken, type Actor, type ActorOf } from "./auth";

export const SESSION_COOKIE = "session";

export const getActor = cache(async (): Promise<Actor | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? actorFromToken(getDb(), token) : null;
});

/** Every page and action calls this first. The wrong role is sent to its own home page. */
export async function requireRole<R extends Role>(...roles: R[]): Promise<ActorOf<R>> {
  const actor = await getActor();
  if (!actor) redirect("/");
  if (!(roles as Role[]).includes(actor.role)) redirect(`/${actor.role}`);
  return actor as ActorOf<R>;
}

export async function setSessionCookie(token: string, expires: Date) {
  // Secure whenever the site is served over HTTPS; plain HTTP still works for a demo on a local network.
  const secure = (await headers()).get("x-forwarded-proto") === "https";
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", secure, expires });
}

type Outcome = { ok?: string; error?: ErrorCode };

export function withOutcome(path: string, outcome: Outcome) {
  const [key, value] = Object.entries(outcome)[0]!;
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${value}`;
}

/** Runs a change, then returns to a page that shows how it went. Needs no JavaScript on the phone. */
export async function finish(work: () => void | string | Promise<void | string>, onError: string, onOk: string): Promise<never> {
  let target = onOk;
  try {
    target = (await work()) || onOk;
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    target = withOutcome(onError, { error: error.code });
  }
  // Returning to the page we came from would otherwise show the copy kept in the browser.
  revalidatePath("/", "layout");
  redirect(target);
}
