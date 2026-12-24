import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { pick } from "@/lib/l10n";
import type { Choice } from "@/server/careers";

export async function ChoiceList({ choices }: { choices: Choice[] }) {
  const [t, locale] = await Promise.all([getTranslations("careers"), getLocale()]);
  return (
    <ul className="stack">
      {choices.map(({ node, note, jobs }) => (
        <li key={node.id}>
          <Link prefetch={false} href={`/careers/${node.code}`} className="card block no-underline hover:border-brand">
            <span className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-bold text-brand">{pick(node.name, locale)}</span>
              {node.duration && <span className="text-sm text-soft">{pick(node.duration, locale)}</span>}
            </span>
            <span className="mt-1 block">{pick(node.summary, locale)}</span>
            {note && <span className="mt-2 block rounded-lg bg-warn-bg p-2 text-sm text-warn">{pick(note, locale)}</span>}
            {node.stage !== "job" && jobs.length > 0 && (
              <span className="mt-2 block text-sm text-soft">
                <span className="font-semibold">{t("canLead")}</span> {jobs.map((j) => pick(j.name, locale)).join(locale === "ur" ? "، " : ", ")}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
