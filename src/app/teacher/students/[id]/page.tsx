import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ProfileView } from "@/components/profile-view";
import { Notice, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { subjects } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { pick } from "@/lib/l10n";
import { studentProfile } from "@/server/results";
import { requireRole } from "@/server/session";
import { uploadCertificateAction, uploadResultAction } from "../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Search };

export default async function TeacherStudent({ params, searchParams }: Props) {
  const actor = await requireRole("teacher");
  const id = Number((await params).id);
  const db = getDb();
  let profile;
  try {
    profile = studentProfile(db, actor, id);
  } catch (error) {
    if (error instanceof AppError) notFound();
    throw error;
  }
  const [t, p, locale] = await Promise.all([getTranslations("teacher"), getTranslations("profile"), getLocale()]);
  const year = new Date().getFullYear();
  return (
    <>
      <div>
        <h1>{profile.name}</h1>
        <p className="text-soft"><bdi>{p("classLevel", { level: profile.classLevel })}</bdi> · <bdi>{profile.school}</bdi></p>
      </div>
      <Notice search={searchParams} />
      <details className="card">
        <summary className="cursor-pointer font-bold">{t("addResult")}</summary>
        <form action={uploadResultAction} className="mt-3 grid grid-cols-2 gap-3">
          <input type="hidden" name="studentId" value={id} />
          <label className="col-span-2">
            {t("subject")}
            <select className="field" name="subjectId" required>
              {db.select().from(subjects).all().map((s) => <option key={s.id} value={s.id}>{pick(s.name, locale)}</option>)}
            </select>
          </label>
          <label>{t("class")}<input className="field" name="classLevel" type="number" min={1} max={12} defaultValue={profile.classLevel} required /></label>
          <label>{t("year")}<input className="field" name="year" type="number" min={2000} max={year} defaultValue={year} required /></label>
          <label className="col-span-2">
            {t("term")}
            <select className="field" name="term" required>{[1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
          <label>{t("marks")}<input className="field" name="marks" type="number" min={0} step="0.5" inputMode="decimal" required /></label>
          <label>{t("total")}<input className="field" name="total" type="number" min={1} defaultValue={100} inputMode="numeric" required /></label>
          <button className="btn col-span-2">{t("sendForCheck")}</button>
        </form>
      </details>
      <details className="card">
        <summary className="cursor-pointer font-bold">{t("addCertificate")}</summary>
        <form action={uploadCertificateAction} className="stack mt-3">
          <input type="hidden" name="studentId" value={id} />
          <label>{t("certTitle")}<input className="field" name="title" maxLength={120} required /></label>
          <label>{t("issuer")}<input className="field" name="issuer" maxLength={120} required /></label>
          <label>{t("issuedOn")}<input className="field" name="issuedOn" type="date" required /></label>
          <button className="btn">{t("sendForCheck")}</button>
        </form>
      </details>
      <ProfileView profile={profile} />
    </>
  );
}
