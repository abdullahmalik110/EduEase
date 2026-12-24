import { getLocale, getTranslations } from "next-intl/server";
import { DecideForm } from "@/components/decide";
import { Badge, Empty, Notice, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { formatDate, pick } from "@/lib/l10n";
import { requireRole } from "@/server/session";
import { pendingChecks, type CheckDetails } from "@/server/verification";
import { decideVerificationAction } from "./actions";

export default async function AdminHome({ searchParams }: { searchParams: Search }) {
  const actor = await requireRole("admin");
  const [t, p, locale] = await Promise.all([getTranslations("checks"), getTranslations("profile"), getLocale()]);
  const checks = pendingChecks(getDb(), actor);

  const describe = (d: CheckDetails): { title: string; facts: [label: string, value: string][] } => {
    switch (d.kind) {
      case "school":
        return { title: d.name, facts: [[t("registrationNo"), d.registrationNo], [t("district"), pick(d.district, locale)]] };
      case "teacher":
        return { title: d.name, facts: [[t("email"), d.email], [t("school"), d.school], [t("schoolStatus"), t(d.schoolApproved ? "schoolYes" : "schoolNo")]] };
      case "result":
        return {
          title: `${d.student}: ${pick(d.subject, locale)}`,
          facts: [[t("marks"), `${d.marks}/${d.total}`], [t("term"), p("termLong", { classLevel: d.classLevel, year: d.year, term: d.term })], [t("school"), d.school]],
        };
      case "certificate":
        return { title: `${d.student}: ${d.title}`, facts: [[t("issuer"), d.issuer], [t("issuedOn"), formatDate(d.issuedOn, locale)], [t("school"), d.school]] };
    }
  };

  return (
    <>
      <h1>{t("title")}</h1>
      <Notice search={searchParams} />
      <p className="text-soft">{t("waiting", { count: checks.length })}</p>
      {checks.length === 0 && <Empty>{t("none")}</Empty>}
      {checks.map((c) => {
        const { title, facts } = describe(c.details);
        return (
          <article key={c.id} className="card">
            <Badge tone="plain">{t(`kind.${c.details.kind}`)}</Badge>
            <h2 className="mt-2">{title}</h2>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {facts.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-soft">{label}</dt>
                  <dd className="min-w-0 break-words"><bdi>{value}</bdi></dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-sm text-soft">{t("sentBy", { name: c.sentBy, date: formatDate(c.createdAt, locale) })}</p>
            <details className="mt-3">
              <summary className="cursor-pointer py-2 font-semibold text-brand">{t("decide")}</summary>
              <div className="mt-2"><DecideForm id={c.id} action={decideVerificationAction} /></div>
            </details>
          </article>
        );
      })}
    </>
  );
}
