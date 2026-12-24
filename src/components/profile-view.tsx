import { getLocale, getTranslations } from "next-intl/server";
import { formatDate, pick } from "@/lib/l10n";
import type { studentProfile } from "@/server/results";
import { BarList, TrendLine } from "./charts";
import { Empty, StatusBadge } from "./ui";

/** Results, charts and certificates. The student and their teacher see the same thing. */
export async function ProfileView({ profile }: { profile: ReturnType<typeof studentProfile> }) {
  const [t, locale] = await Promise.all([getTranslations("profile"), getLocale()]);
  return (
    <>
      {profile.average !== null ? (
        <>
          <section className="card">
            <h2>{t("latest")}</h2>
            <p className="text-soft">{t("latestHelp")}</p>
            <p className="my-2 text-4xl font-bold tabular-nums">{profile.average}%</p>
            <p className="mb-4 text-soft">{t("average")}</p>
            <BarList label={t("bySubject")} bars={profile.latest.map((s) => ({ key: s.code, label: pick(s.subject, locale), percent: s.percent }))} />
          </section>
          <section className="card">
            <h2>{t("progress")}</h2>
            <p className="mb-2 text-soft">{t("progressHelp")}</p>
            <TrendLine
              label={t("progress")}
              points={profile.terms.slice(-6).map((p) => ({ key: `${p.year}-${p.term}`, label: t("termShort", p), percent: p.percent }))}
            />
          </section>
        </>
      ) : (
        <Empty>{t("noResults")}</Empty>
      )}
      <section className="card">
        <h2>{t("certificates")}</h2>
        {profile.certificates.length === 0 && <p className="mt-2 text-soft">{t("noCertificates")}</p>}
        <ul className="mt-2 divide-y divide-line">
          {profile.certificates.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-soft"><bdi>{c.issuer}</bdi> · <bdi>{formatDate(c.issuedOn, locale)}</bdi></p>
                {c.reason && <p className="text-sm text-bad">{t("rejectedBecause")} <bdi>{c.reason}</bdi></p>}
              </div>
              <StatusBadge status={c.status} />
            </li>
          ))}
        </ul>
      </section>
      {profile.results.length > 0 && (
        <details className="card">
          <summary className="cursor-pointer font-bold">{t("allResults", { count: profile.results.length })}</summary>
          <p className="mt-2 text-soft">{t("onlyApproved")}</p>
          <ul className="mt-2 divide-y divide-line">
            {profile.results.map(({ result: r, subject, reason }) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <p>{pick(subject, locale)}: <span className="font-semibold tabular-nums" dir="ltr">{r.marks}/{r.total}</span></p>
                  <p className="text-sm text-soft">{t("termLong", { classLevel: r.classLevel, year: r.year, term: r.term })}</p>
                  {reason && <p className="text-sm text-bad">{t("rejectedBecause")} <bdi>{reason}</bdi></p>}
                </div>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
