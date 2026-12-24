import { getLocale, getTranslations } from "next-intl/server";
import { answerConsentAction } from "@/app/actions";
import { Notice, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { formatDate } from "@/lib/l10n";
import { consentByToken } from "@/server/consent";

type Props = { params: Promise<{ token: string }>; searchParams: Search };

export default async function ConsentPage({ params, searchParams }: Props) {
  const { token } = await params;
  const [t, locale] = await Promise.all([getTranslations("consent"), getLocale()]);
  const request = consentByToken(getDb(), token);
  if (!request)
    return (
      <>
        <h1>{t("invalidTitle")}</h1>
        <p>{t("invalid")}</p>
      </>
    );
  const student = request.studentName;
  return (
    <>
      <h1>{t("title", { student })}</h1>
      <p>{t("intro", { guardian: request.guardian.name, student })}</p>
      <Notice search={searchParams} />
      <section className="card">
        <h2>{t("ifYes")}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-5">
          <li>{t("yes1", { student })}</li>
          <li>{t("yes2")}</li>
          <li>{t("yes3")}</li>
        </ul>
        <h2 className="mt-4">{t("ifNo")}</h2>
        <p className="mt-1">{t("no1", { student })}</p>
        <p className="mt-3 text-soft">{t("change")}</p>
      </section>
      <form action={answerConsentAction} className="card stack">
        <input type="hidden" name="token" value={token} />
        <label>
          {t("income")}
          <span className="block font-normal text-soft" id="income-help">{t("incomeHelp")}</span>
          <input className="field" name="familyIncome" inputMode="numeric" pattern="[0-9,]*" dir="ltr" aria-describedby="income-help" />
        </label>
        <button className="btn" name="answer" value="yes">{t("agree")}</button>
        <button className="btn btn-danger" name="answer" value="no">{t("refuse")}</button>
        <p className="text-sm text-soft">{t("expires", { date: formatDate(request.consent.expiresAt, locale) })}</p>
      </form>
    </>
  );
}
