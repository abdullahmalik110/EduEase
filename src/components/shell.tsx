import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { logoutAction, setLocaleAction } from "@/app/actions";
import type { Role } from "@/db/schema";
import { LOCALE_NAMES, LOCALES } from "@/lib/l10n";
import { getActor } from "@/server/session";
import { NavLink } from "./nav-link";

const NAV = {
  student: [["/student", "profile"], ["/student/quizzes", "quizzes"], ["/student/careers", "careers"], ["/student/funding", "funding"], ["/help", "help"]],
  teacher: [["/teacher", "students"], ["/student/careers", "careers"], ["/help", "help"]],
  admin: [["/admin", "checks"], ["/admin/applications", "applications"], ["/admin/help", "helpRequests"], ["/admin/audit", "audit"]],
} as const satisfies Record<Role, readonly (readonly [string, string])[]>;

export async function Shell({ children }: { children: ReactNode }) {
  const [actor, locale, t] = await Promise.all([getActor(), getLocale(), getTranslations()]);
  const nav = actor ? NAV[actor.role] : [];
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:p-3">{t("shell.skip")}</a>
      <header className="bg-brand-deep text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-3 px-4 py-1">
          <Link href="/" className="me-auto py-2 text-lg font-bold no-underline">EduEase</Link>
          <form action={setLocaleAction}>
            {LOCALES.filter((l) => l !== locale).map((l) => (
              <button key={l} name="locale" value={l} lang={l} className="min-h-11 cursor-pointer px-2 underline underline-offset-4">
                {LOCALE_NAMES[l]}
              </button>
            ))}
          </form>
          {actor && (
            <form action={logoutAction}>
              <button className="min-h-11 cursor-pointer px-2 underline underline-offset-4">{t("shell.logout")}</button>
            </form>
          )}
        </div>
        <p className="bg-warn-bg px-4 py-1 text-center text-sm text-warn">{t("shell.demo")}</p>
      </header>
      {nav.length > 0 && (
        <nav aria-label={t("shell.menu")} className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card sm:static sm:border-b sm:border-t-0">
          <ul className="mx-auto flex max-w-3xl">
            {nav.map(([href, key]) => (
              <li key={href} className="flex-1">
                <NavLink href={href} exact={href === `/${actor!.role}`}>{t(`nav.${key}`)}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <main id="main" className="stack mx-auto max-w-3xl px-4 pb-28 pt-5 sm:pb-12">{children}</main>
    </>
  );
}
