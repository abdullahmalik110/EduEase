import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Badge, StatusBadge } from "@/components/ui";
import { getDb } from "@/db";
import { formatDate, formatMoney, pick } from "@/lib/l10n";
import { schemesFor } from "@/server/funding";
import { requireRole } from "@/server/session";

const TONE = { eligible: "good", missing: "warn", not_eligible: "bad" } as const;

export default async function Funding() {
  const actor = await requireRole("student");
  const [t, locale] = await Promise.all([getTranslations("funding"), getLocale()]);
  return (
    <>
      <div>
        <h1>{t("title")}</h1>
        <p className="mt-1 text-soft">{t("intro")}</p>
      </div>
      <ul className="stack">
        {schemesFor(getDb(), actor).map(({ scheme, verdict, application, closed }) => (
          <li key={scheme.id}>
            <Link prefetch={false} href={`/student/funding/${scheme.id}`} className="card block no-underline hover:border-brand">
              <span className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="plain">{t(scheme.kind)}</Badge>
                {application ? <StatusBadge status={application.status} /> : <Badge tone={TONE[verdict]}>{t(`verdict.${verdict}`)}</Badge>}
              </span>
              <span className="mt-2 block font-bold text-brand">{pick(scheme.name, locale)}</span>
              <span className="block">{pick(scheme.summary, locale)}</span>
              <span className="mt-1 block text-sm text-soft">
                <bdi>{formatMoney(scheme.amount, scheme.currency)}</bdi> · {closed ? t("closed") : t("applyBy", { date: formatDate(scheme.deadline, locale) })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
