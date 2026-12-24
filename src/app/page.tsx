import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ClearDevice } from "@/components/clear-device";
import { Notice, type Search } from "@/components/ui";
import { DEMO_ACCOUNTS, demoLoginsOn } from "@/lib/demo";
import { getActor } from "@/server/session";
import { demoLoginAction, loginAction } from "./actions";

export default async function Home({ searchParams }: { searchParams: Search }) {
  const actor = await getActor();
  if (actor) redirect(`/${actor.role}`);
  const t = await getTranslations("home");
  return (
    <>
      {(await searchParams).bye && <ClearDevice />}
      <div>
        <h1>{t("title")}</h1>
        <p className="mt-2 text-soft">{t("intro")}</p>
      </div>
      <Notice search={searchParams} />
      {demoLoginsOn() && (
        <section className="card">
          <h2>{t("demoTitle")}</h2>
          <form action={demoLoginAction} className="mt-3 grid gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.key} name="account" value={a.key} className="btn btn-quiet flex-col items-start! text-start!">
                <span>{t(`demo.${a.key}`)}</span>
                <span className="text-sm font-normal text-soft">{a.name}</span>
              </button>
            ))}
          </form>
        </section>
      )}
      <section className="card">
        <h2>{t("loginTitle")}</h2>
        <form action={loginAction} className="stack mt-3">
          <label>
            {t("email")}
            <input className="field" name="email" type="email" autoComplete="username" required dir="ltr" />
          </label>
          <label>
            {t("password")}
            <input className="field" name="password" type="password" autoComplete="current-password" required dir="ltr" />
          </label>
          <button className="btn">{t("login")}</button>
        </form>
        <p className="mt-4">
          {t("newTeacher")} <Link className="link" href="/register">{t("register")}</Link>
        </p>
      </section>
      <p><Link className="link" href="/careers">{t("careers")}</Link></p>
    </>
  );
}
