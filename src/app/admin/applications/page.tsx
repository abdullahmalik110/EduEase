import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Empty, Notice, StatusBadge, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { formatDate, formatMoney, pick } from "@/lib/l10n";
import { listApplications } from "@/server/funding";
import { requireRole } from "@/server/session";

export default async function Applications({ searchParams }: { searchParams: Search }) {
  const actor = await requireRole("admin");
  const [t, locale] = await Promise.all([getTranslations("adminApps"), getLocale()]);
  const { pending, decided } = listApplications(getDb(), actor);
  const list = (rows: typeof pending) => (
    <ul className="stack">
      {rows.map(({ application: a, scheme, studentName }) => (
        <li key={a.id}>
          <Link prefetch={false} href={`/admin/applications/${a.id}`} className="card flex flex-wrap items-center justify-between gap-2 no-underline hover:border-brand">
            <span>
              <span className="block font-semibold">{studentName}</span>
              <span className="block">{pick(scheme.name, locale)}</span>
              <span className="text-sm text-soft"><bdi>{formatMoney(scheme.amount, scheme.currency)}</bdi> · <bdi>{formatDate(a.createdAt, locale)}</bdi></span>
            </span>
            <StatusBadge status={a.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <h1>{t("title")}</h1>
      <Notice search={searchParams} />
      <h2>{t("waiting", { count: pending.length })}</h2>
      {pending.length === 0 ? <Empty>{t("none")}</Empty> : list(pending)}
      {decided.length > 0 && <><h2>{t("decided")}</h2>{list(decided)}</>}
    </>
  );
}
