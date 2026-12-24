import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { decideApplicationAction } from "@/app/admin/actions";
import { BarList } from "@/components/charts";
import { DecideForm } from "@/components/decide";
import { RuleChecks } from "@/components/rule-checks";
import { Notice, StatusBadge, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { formatDate, formatMoney, pick } from "@/lib/l10n";
import { applicationForAdmin } from "@/server/funding";
import { requireRole } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Search };

export default async function ApplicationPage({ params, searchParams }: Props) {
  const actor = await requireRole("admin");
  const found = applicationForAdmin(getDb(), actor, Number((await params).id));
  if (!found) notFound();
  const { application: a, scheme, student, studentName, consent, scores, stillEligible } = found;
  const [t, p, locale] = await Promise.all([getTranslations("adminApps"), getTranslations("profile"), getLocale()]);
  return (
    <>
      <Link className="link" href="/admin/applications">{t("back")}</Link>
      <div>
        <h1>{studentName}</h1>
        <p className="text-soft"><bdi>{p("classLevel", { level: student.classLevel })}</bdi> · <bdi>{student.school}</bdi></p>
      </div>
      <Notice search={searchParams} />
      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>{pick(scheme.name, locale)}</h2>
          <StatusBadge status={a.status} />
        </div>
        <p className="mt-1 text-soft"><bdi>{formatMoney(scheme.amount, scheme.currency)}</bdi> · {t("sent", { date: formatDate(a.createdAt, locale) })}</p>
        <p className="mt-2">{pick(scheme.terms, locale)}</p>
      </section>
      {!consent && <p className="rounded-lg bg-bad-bg p-4 text-bad">{t("noConsent")}</p>}
      {consent && (
        <>
          <section className="card">
            <h2>{t("statement")}</h2>
            <p className="mt-2 whitespace-pre-wrap" dir="auto">{a.statement}</p>
          </section>
          <section className="card stack">
            <h2>{t("rules")}</h2>
            <RuleChecks checks={a.snapshot} />
            {a.status === "pending" && !stillEligible && <p className="rounded-lg bg-warn-bg p-3 text-warn">{t("changed")}</p>}
          </section>
          <section className="card stack">
            <h2>{t("scores")}</h2>
            <BarList label={t("scores")} bars={scores.map((s) => ({ key: s.code, label: pick(s.subject, locale), percent: s.percent }))} />
          </section>
        </>
      )}
      <section className="card stack">
        <h2>{t("decision")}</h2>
        {a.status === "pending" ? (
          <DecideForm id={a.id} action={decideApplicationAction} canApprove={consent} />
        ) : (
          <p dir="auto">{a.decisionReason}</p>
        )}
      </section>
    </>
  );
}
