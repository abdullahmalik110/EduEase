import type { AccountId } from "@/lib/types";
import { ACCOUNTS } from "./schools";

/** Demo logins only. They are public on purpose and protect nothing: a real service checks passwords on a server. */
export const DEMO_PASSWORD = "EduEase-2026";

export const usernameOf = (name: string) => name.toLowerCase().replace(" ", ".");

export function findLogin(username: string, password: string): AccountId | undefined {
  if (password !== DEMO_PASSWORD) return undefined;
  return ACCOUNTS.find((a) => usernameOf(a.name) === username.trim().toLowerCase())?.id;
}
