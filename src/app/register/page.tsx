import { asc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { registerAction } from "@/app/actions";
import { Notice, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { regions, schools } from "@/db/schema";
import { pick } from "@/lib/l10n";
import { getActor } from "@/server/session";

export default async function Register({ searchParams }: { searchParams: Search }) {
  if (await getActor()) redirect("/");
  const [t, locale] = await Promise.all([getTranslations("register"), getLocale()]);
  const db = getDb();
  const known = db.select().from(schools).where(eq(schools.status, "approved")).orderBy(asc(schools.name)).all();
  const districts = db.select().from(regions).where(eq(regions.kind, "district")).all();
  return (
    <>
      <h1>{t("title")}</h1>
      <p className="text-soft">{t("intro")}</p>
      <Notice search={searchParams} />
      <form action={registerAction} className="card stack">
        <label>{t("name")}<input className="field" name="name" required maxLength={80} autoComplete="name" /></label>
        <label>{t("email")}<input className="field" name="email" type="email" required maxLength={120} dir="ltr" autoComplete="username" /></label>
        <label>
          {t("password")}
          <input className="field" name="password" type="password" required minLength={8} dir="ltr" autoComplete="new-password" />
        </label>
        <label>
          {t("school")}
          <select className="field" name="school" required defaultValue="">
            <option value="" disabled>{t("choose")}</option>
            {known.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            <option value="new">{t("newSchool")}</option>
          </select>
        </label>
        <fieldset className="stack rounded-lg border border-line p-3">
          <legend className="px-1 font-semibold">{t("newSchoolDetails")}</legend>
          <label>{t("schoolName")}<input className="field" name="schoolName" maxLength={120} /></label>
          <label>{t("registrationNo")}<input className="field" name="registrationNo" maxLength={40} dir="ltr" /></label>
          <label>
            {t("district")}
            <select className="field" name="regionId">
              {districts.map((d) => <option key={d.id} value={d.id}>{pick(d.name, locale)}</option>)}
            </select>
          </label>
        </fieldset>
        <button className="btn">{t("submit")}</button>
      </form>
    </>
  );
}
