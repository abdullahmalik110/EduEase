import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui";
import { getDb } from "@/db";
import { pick } from "@/lib/l10n";
import { attemptReview } from "@/server/quizzes";
import { requireRole } from "@/server/session";

export default async function QuizResult({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireRole("student");
  const review = attemptReview(getDb(), actor, Number((await params).id));
  if (!review) notFound();
  const [t, locale] = await Promise.all([getTranslations("quiz"), getLocale()]);
  const weak = review.topics.filter((x) => x.weak);
  return (
    <>
      <div>
        <h1>{t("scoreTitle", { score: review.score, total: review.total })}</h1>
        <p className="text-soft">{pick(review.subject, locale)}</p>
      </div>
      <section className="card">
        <h2>{t("byTopic")}</h2>
        <ul className="mt-2 divide-y divide-line">
          {review.topics.map((x) => (
            <li key={x.code} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>{pick(x.name, locale)}</span>
              <span className="flex items-center gap-2">
                <span className="font-semibold tabular-nums" dir="ltr">{x.right}/{x.total}</span>
                <Badge tone={x.weak ? "warn" : "good"}>{t(x.weak ? "practise" : "good")}</Badge>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>{t("next")}</h2>
        {weak.length === 0 && <p className="mt-1">{t("allGood")}</p>}
        {weak.map((x) => (
          <div key={x.code} className="mt-3 rounded-lg bg-tint p-3">
            <p className="font-semibold">{pick(x.name, locale)}</p>
            <p>{pick(x.practice, locale)}</p>
          </div>
        ))}
      </section>
      <section className="stack">
        <h2>{t("answers")}</h2>
        {review.answers.map(({ question: q, chosenIndex, correct }, n) => (
          <article key={q.id} className="card">
            <p className="font-semibold" dir="auto">{n + 1}. {pick(q.prompt, locale)}</p>
            <div className="my-2"><Badge tone={correct ? "good" : "bad"}>{t(correct ? "right" : "wrong")}</Badge></div>
            {!correct && <p>{t("yours")} <bdi>{pick(q.options[chosenIndex]!, locale)}</bdi></p>}
            <p>{t("correct")} <bdi className="font-semibold">{pick(q.options[q.correctIndex]!, locale)}</bdi></p>
            <p className="mt-1 text-soft" dir="auto">{pick(q.explanation, locale)}</p>
          </article>
        ))}
      </section>
      <Link className="btn" href={`/student/quizzes/${review.quizId}`}>{t("again")}</Link>
      <Link className="btn btn-quiet" href="/student/quizzes">{t("back")}</Link>
    </>
  );
}
