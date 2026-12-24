import { getTranslations } from "next-intl/server";
import type { Search } from "@/components/ui";

export default async function ConsentDone({ searchParams }: { searchParams: Search }) {
  const t = await getTranslations("consent");
  const yes = (await searchParams).answer === "yes";
  return (
    <>
      <h1>{t(yes ? "doneYesTitle" : "doneNoTitle")}</h1>
      <p>{t(yes ? "doneYes" : "doneNo")}</p>
    </>
  );
}
