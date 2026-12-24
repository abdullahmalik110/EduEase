import { getTranslations } from "next-intl/server";
import { ConsentCard } from "@/components/consent-card";
import { Notice, type Search } from "@/components/ui";
import { requireRole } from "@/server/session";

export default async function StudentHome({ searchParams }: { searchParams: Search }) {
  const actor = await requireRole("student");
  const t = await getTranslations("profile");
  const { consentLink } = await searchParams;
  return (
    <>
      <h1>{actor.name}</h1>
      <p className="text-soft">{t("classLevel", { level: actor.classLevel })}</p>
      <Notice search={searchParams} />
      <ConsentCard actor={actor} link={typeof consentLink === "string" ? consentLink : undefined} />
    </>
  );
}
