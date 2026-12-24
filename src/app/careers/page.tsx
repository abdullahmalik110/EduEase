import { getLocale, getTranslations } from "next-intl/server";
import { ChoiceList } from "@/components/choice-list";
import { getDb } from "@/db";
import { SOURCES, SOURCES_CHECKED } from "@/lib/career-sources";
import { formatDate, pick } from "@/lib/l10n";
import { careerMap } from "@/server/careers";
import { getActor } from "@/server/session";

/** Open to everyone: it holds no personal data. */
export default async function Careers() {
  const [actor, t, locale] = await Promise.all([getActor(), getTranslations("careers"), getLocale()]);
  const map = careerMap(getDb());
  const pastClass8 = actor?.role === "student" && actor.classLevel > 8;
  const starts = pastClass8 ? ["after-10", "after-8"] : ["after-8", "after-10"];
  return (
    <>
      <div>
        <h1>{t("title")}</h1>
        <p className="mt-1 text-soft">{t("intro")}</p>
      </div>
      {starts.map((code, i) => {
        const start = map.find(code);
        return start && (
          <details key={code} open={i === 0} className="stack">
            <summary className="cursor-pointer rounded-lg bg-tint px-4 py-3 text-lg font-bold">{pick(start.name, locale)}</summary>
            <p className="my-3 text-soft">{pick(start.summary, locale)}</p>
            <ChoiceList choices={map.choices(start.id)} />
          </details>
        );
      })}
      <section className="text-sm text-soft">
        <p>{t("rulesChange", { date: formatDate(SOURCES_CHECKED, locale) })}</p>
        <ul className="mt-1 list-disc ps-5">
          {SOURCES.map((s) => <li key={s.url}><a className="underline" href={s.url} rel="noreferrer" lang="en">{s.name}</a></li>)}
        </ul>
      </section>
    </>
  );
}
