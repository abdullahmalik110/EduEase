import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { requestConsentAction } from "@/app/student/actions";
import { getDb } from "@/db";
import type { StudentActor } from "@/server/auth";
import { consentState } from "@/server/consent";
import { Badge } from "./ui";

export async function ConsentCard({ actor, link }: { actor: StudentActor; link?: string }) {
  const t = await getTranslations("consentCard");
  const { state, waiting, guardian } = consentState(getDb(), actor.studentId);
  return (
    <section className="card stack" id="consent">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{t("title")}</h2>
        <Badge tone={state === "granted" ? "good" : state === "refused" ? "bad" : "warn"}>{t(`state.${state}`)}</Badge>
      </div>
      <p className="text-soft">{t(`text.${state}`, { guardian: guardian ?? "" })}</p>
      {link ? (
        <div className="rounded-lg bg-warn-bg p-3 text-warn">
          <p>{t("linkDemo", { guardian: guardian ?? "" })}</p>
          <Link className="mt-2 inline-block font-semibold underline" href={`/consent/${encodeURIComponent(link)}`}>{t("openLink")}</Link>
        </div>
      ) : (
        waiting && <p>{t("waiting")}</p>
      )}
      <form action={requestConsentAction}>
        <button className="btn btn-quiet w-full sm:w-auto">{t(state === "granted" ? "askAgain" : "ask")}</button>
      </form>
    </section>
  );
}
