import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { Search } from "@/components/ui";
import { getDb } from "@/db";
import { formatDateTime } from "@/lib/l10n";
import { AUDIT_ACTIONS, listAudit } from "@/server/audit";
import { requireRole } from "@/server/session";

export default async function Audit({ searchParams }: { searchParams: Search }) {
  await requireRole("admin");
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const [t, locale] = await Promise.all([getTranslations("audit"), getLocale()]);
  const { rows, hasMore } = listAudit(getDb(), page);
  return (
    <>
      <div>
        <h1>{t("title")}</h1>
        <p className="mt-1 text-soft">{t("intro")}</p>
      </div>
      <ol className="card divide-y divide-line py-1">
        {rows.map((r) => {
          const action = AUDIT_ACTIONS.find((a) => a === r.action);
          return (
            <li key={r.id} className="py-3">
              <p className="font-semibold">{action ? t(`action.${action}`) : r.action}</p>
              <p className="text-sm"><bdi>{r.actor}</bdi> · <bdi>{t(`entity.${r.entity}`)} #{r.entityId}</bdi></p>
              {r.reason && <p className="mt-1 text-sm">{t("reason")} <bdi>{r.reason}</bdi></p>}
              <p className="text-sm text-soft">{formatDateTime(r.at, locale)}</p>
            </li>
          );
        })}
      </ol>
      <div className="flex justify-between">
        {page > 1 ? <Link className="link py-2" href={`/admin/audit?page=${page - 1}`}>{t("newer")}</Link> : <span />}
        {hasMore && <Link className="link py-2" href={`/admin/audit?page=${page + 1}`}>{t("older")}</Link>}
      </div>
    </>
  );
}
