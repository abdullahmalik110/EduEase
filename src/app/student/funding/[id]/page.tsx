import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { applyAction } from "@/app/student/actions";
import { RuleChecks } from "@/components/rule-checks";
import { Badge, Notice, StatusBadge, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { formatDate, formatMoney, pick } from "@/lib/l10n";
import { consentState } from "@/server/consent";
import { schemesFor, TEXT_MAX } from "@/server/funding";
import { requireRole } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Search };

export default async function SchemePage({ params, searchParams }: Props) {
  const actor = await requireRole("student");
  const id = Number((await params).id);
  const found = schemesFor(getDb(), actor).find((s) => s.scheme.id === id);
  if (!found) notFound();
  const { scheme, verdict, checks, application, closed } = found;
  const [t, locale] = await Promise.all([getTranslations("funding"), getLocale()]);
  const consent = consentState(getDb(), actor.studentId).state === "granted";
  return (
    <>
      <Link className="link" href="/student/funding">{t("back")}</Link>
      <div>
        <h1>{pick(scheme.name, locale)}</h1>
        <p className="mt-1">{pick(scheme.summary, locale)}</p>
      </div>
      <Notice search={searchParams} />
      {application && (
        <section className="card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>{t("yours")}</h2>
            <StatusBadge status={application.status} />
          </div>
          <p className="mt-1">{t(`status.${application.status}`)}</p>
          {application.decisionReason && <p className="mt-2 rounded-lg bg-tint p-3"><span className="font-semibold">{t("reason")}</span> <bdi>{application.decisionReason}</bdi></p>}
        </section>
      )}
      <section className="card">
        <Badge tone="plain">{t(scheme.kind)}</Badge>
        <p className="mt-2 text-3xl font-bold"><bdi>{formatMoney(scheme.amount, scheme.currency)}</bdi></p>
        <p className={scheme.kind === "loan" ? "mt-2 rounded-lg bg-warn-bg p-3 text-warn" : "mt-1"}>{pick(scheme.terms, locale)}</p>
        <p className="mt-2 text-soft">{closed ? t("closed") : t("applyBy", { date: formatDate(scheme.deadline, locale) })}</p>
      </section>
      <section className="card stack">
        <h2>{t(`why.${verdict}`)}</h2>
        <RuleChecks checks={checks} />
        <p className="text-sm text-soft">{t("rulesOnly")}</p>
      </section>
      {!application && !closed && verdict !== "not_eligible" && !consent && (
        <section className="card stack">
          <h2>{t("consentTitle")}</h2>
          <p>{t("consentText")}</p>
          <Link className="btn" href="/student#consent">{t("consentLink")}</Link>
        </section>
      )}
      {!application && !closed && verdict === "eligible" && consent && (
        <form action={applyAction} className="card stack">
          <h2>{t("apply")}</h2>
          <input type="hidden" name="schemeId" value={scheme.id} />
          <label>
            {t("statement")}
            <span className="block font-normal text-soft" id="hint">{t("statementHelp")}</span>
            <textarea className="field" name="statement" rows={5} required maxLength={TEXT_MAX} dir="auto" aria-describedby="hint" />
          </label>
          <button className="btn">{t("send")}</button>
        </form>
      )}
    </>
  );
}
