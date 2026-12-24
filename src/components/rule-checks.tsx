import { getLocale, getTranslations } from "next-intl/server";
import { getDb } from "@/db";
import { regions, type RuleCheck } from "@/db/schema";
import { formatMoney, pick } from "@/lib/l10n";

const LOOK = {
  met: { icon: "✓", style: "bg-good-bg text-good" },
  not_met: { icon: "✕", style: "bg-bad-bg text-bad" },
  missing: { icon: "?", style: "bg-warn-bg text-warn" },
} as const;

/** Every rule, whether it is met, and the value we compared. */
export async function RuleChecks({ checks }: { checks: RuleCheck[] }) {
  const [t, p, locale] = await Promise.all([getTranslations("rules"), getTranslations("profile"), getLocale()]);
  const show = ({ field, actual }: RuleCheck): string => {
    if (actual === null) return t(`missing.${field}`);
    switch (field) {
      case "average": return t("on.average", { value: `${actual}%` });
      case "familyIncome": return t("on.familyIncome", { value: formatMoney(Number(actual), "PKR") });
      case "classLevel": return p("classLevel", { level: Number(actual) });
      case "gender": return t(actual === "girl" ? "on.girl" : "on.boy");
      case "schoolVerified": return t(actual ? "on.schoolYes" : "on.schoolNo");
      case "province": {
        const region = getDb().select().from(regions).all().find((r) => r.code === actual);
        return region ? pick(region.name, locale) : String(actual);
      }
    }
  };
  return (
    <ul className="space-y-3">
      {checks.map((c) => (
        <li key={c.field} className="flex gap-3">
          <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full font-bold ${LOOK[c.outcome].style}`}>{LOOK[c.outcome].icon}</span>
          <span>
            <span className="block font-medium">{pick(c.label, locale)}</span>
            <span className="text-sm text-soft"><span className="font-semibold">{t(`outcome.${c.outcome}`)}{locale === "ur" ? "۔" : "."}</span> {show(c)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
