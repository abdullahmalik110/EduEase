import { getLocale, getTranslations } from "next-intl/server";
import { SubmitButton } from "@/components/submit-button";
import { Badge, Notice, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { formatDate } from "@/lib/l10n";
import { TEXT_MAX } from "@/server/funding";
import { conversation, myRequests, QUESTION_MAX } from "@/server/help";
import { requireRole } from "@/server/session";
import { askAction, contactAction } from "./actions";

export default async function Help({ searchParams }: { searchParams: Search }) {
  const actor = await requireRole("student", "teacher");
  const [t, locale] = await Promise.all([getTranslations("help"), getLocale()]);
  const messages = conversation(getDb(), actor.id);
  const requests = myRequests(getDb(), actor.id);
  return (
    <>
      <div>
        <h1>{t("title")}</h1>
        <p className="mt-1 text-soft">{t("intro")}</p>
      </div>
      <Notice search={searchParams} />
      {messages.length > 0 && (
        <ol aria-label={t("chat")} className="space-y-3">
          {messages.map((m, i) => (
            <li
              key={m.id}
              id={i === messages.length - 1 ? "latest" : undefined}
              className={`max-w-[88%] rounded-xl p-3 ${m.author === "user" ? "ms-auto bg-brand text-white" : "me-auto border border-line bg-card"}`}
            >
              <span className={`block text-sm font-semibold ${m.author === "user" ? "" : "text-soft"}`}>{t(`author.${m.author}`)}</span>
              <span className="whitespace-pre-wrap" dir="auto">{m.body}</span>
            </li>
          ))}
        </ol>
      )}
      <form action={askAction} className="card stack">
        <label>
          {t("question")}
          <span className="block font-normal text-soft" id="private">{t("private")}</span>
          <textarea className="field" name="question" rows={2} required maxLength={QUESTION_MAX} dir="auto" aria-describedby="private" />
        </label>
        <SubmitButton pending={t("thinking")}>{t("ask")}</SubmitButton>
      </form>
      <section className="card stack">
        <div>
          <h2>{t("person")}</h2>
          <p className="text-soft">{t("personHelp")}</p>
        </div>
        <form action={contactAction} className="stack">
          <label>{t("message")}<textarea className="field" name="message" rows={3} required maxLength={TEXT_MAX} dir="auto" /></label>
          <button className="btn btn-quiet">{t("send")}</button>
        </form>
        {requests.length > 0 && (
          <ul className="divide-y divide-line">
            {requests.map((r) => (
              <li key={r.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-soft">{formatDate(r.createdAt, locale)}</span>
                  <Badge tone={r.status === "answered" ? "good" : "warn"}>{t(r.status)}</Badge>
                </div>
                <p className="mt-1" dir="auto">{r.message}</p>
                {r.reply && <p className="mt-2 rounded-lg bg-tint p-3"><span className="font-semibold">{t("reply")}</span> <bdi>{r.reply}</bdi></p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
