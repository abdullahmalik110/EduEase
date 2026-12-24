import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ChoiceList } from "@/components/choice-list";
import { getDb } from "@/db";
import { pick } from "@/lib/l10n";
import { careerMap } from "@/server/careers";

export default async function CareerStep({ params }: { params: Promise<{ code: string }> }) {
  const map = careerMap(getDb());
  const node = map.find((await params).code);
  if (!node) notFound();
  const [t, locale] = await Promise.all([getTranslations("careers"), getLocale()]);
  const next = map.choices(node.id);
  const before = map.waysIn(node.id);
  return (
    <>
      <Link className="link" href="/careers">{t("back")}</Link>
      <div>
        <h1>{pick(node.name, locale)}</h1>
        <p className="mt-1">{pick(node.summary, locale)}</p>
      </div>
      {(node.duration || node.needs) && (
        <dl className="card grid gap-3 sm:grid-cols-2">
          {node.duration && <div><dt className="text-soft">{t("duration")}</dt><dd className="font-semibold">{pick(node.duration, locale)}</dd></div>}
          {node.needs && <div><dt className="text-soft">{t("needs")}</dt><dd className="font-semibold">{pick(node.needs, locale)}</dd></div>}
        </dl>
      )}
      {next.length > 0 && <h2>{t("next")}</h2>}
      <ChoiceList choices={next} />
      {before.length > 0 && (
        <section className="card">
          <h2>{t("before")}</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {before.map((b) => <li key={b.id}><Link prefetch={false} className="link inline-block py-2" href={`/careers/${b.code}`}>{pick(b.name, locale)}</Link></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
