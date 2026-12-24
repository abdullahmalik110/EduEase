import { getLocale, getTranslations } from "next-intl/server";
import { answerHelpAction } from "@/app/admin/actions";
import { Empty, Notice, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { formatDate } from "@/lib/l10n";
import { TEXT_MAX } from "@/server/funding";
import { openRequests } from "@/server/help";
import { requireRole } from "@/server/session";

export default async function AdminHelp({ searchParams }: { searchParams: Search }) {
  const actor = await requireRole("admin");
  const [t, p, locale] = await Promise.all([getTranslations("adminHelp"), getTranslations("profile"), getLocale()]);
  const requests = openRequests(getDb(), actor);
  return (
    <>
      <h1>{t("title")}</h1>
      <Notice search={searchParams} />
      {requests.length === 0 && <Empty>{t("none")}</Empty>}
      {requests.map(({ request: r, name, classLevel }) => (
        <article key={r.id} className="card stack">
          <div>
            <h2>{name}</h2>
            <p className="text-sm text-soft">
              <bdi>{classLevel ? p("classLevel", { level: classLevel }) : t("teacher")}</bdi> · <bdi>{formatDate(r.createdAt, locale)}</bdi>
            </p>
          </div>
          <p className="whitespace-pre-wrap" dir="auto">{r.message}</p>
          <form action={answerHelpAction} className="stack">
            <input type="hidden" name="id" value={r.id} />
            <label>{t("reply")}<textarea className="field" name="reply" rows={3} required maxLength={TEXT_MAX} dir="auto" /></label>
            <button className="btn">{t("send")}</button>
          </form>
        </article>
      ))}
    </>
  );
}
