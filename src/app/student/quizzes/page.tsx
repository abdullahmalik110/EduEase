import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { QuizResend } from "@/components/quiz-resend";
import { Empty } from "@/components/ui";
import { getDb } from "@/db";
import { pick } from "@/lib/l10n";
import { practiceSuggestions, quizList } from "@/server/quizzes";
import { requireRole } from "@/server/session";

export default async function Quizzes() {
  const actor = await requireRole("student");
  const db = getDb();
  const [t, p, locale] = await Promise.all([getTranslations("quiz"), getTranslations("profile"), getLocale()]);
  const byClass = Map.groupBy(quizList(db), (q) => q.classLevel);
  // The student's own class comes first.
  const classes = [...byClass.keys()].sort((a, b) => Number(b === actor.classLevel) - Number(a === actor.classLevel) || a - b);
  const suggestions = practiceSuggestions(db, actor);
  return (
    <>
      <h1>{t("title")}</h1>
      <QuizResend studentId={actor.studentId} text={t("waiting")} />
      <section className="stack">
        <div>
          <h2>{t("practiseTitle")}</h2>
          <p className="text-soft">{t("practiseHelp")}</p>
        </div>
        {suggestions.length === 0 && <Empty>{t("nothingWeak")}</Empty>}
        {suggestions.map((s) => (
          <article key={s.code} className="card">
            <h3>{pick(s.subject, locale)}</h3>
            <p className="text-soft">
              {t("why")}{" "}
              {[
                s.quizPercent !== null && t("whyQuiz", { percent: s.quizPercent }),
                s.schoolPercent !== null && t("whySchool", { percent: s.schoolPercent }),
              ].filter(Boolean).join(" ")}
            </p>
            {s.topics.map((topic) => (
              <div key={topic.code} className="mt-3 rounded-lg bg-tint p-3">
                <p className="font-semibold">{pick(topic.name, locale)}</p>
                <p>{pick(topic.practice, locale)}</p>
              </div>
            ))}
            {s.topics.length === 0 && s.quizPercent === null && <p className="mt-2">{t("takeQuiz")}</p>}
          </article>
        ))}
      </section>
      {classes.map((level) => (
        <section key={level}>
          <h2>{p("classLevel", { level })}</h2>
          <ul className="mt-2 grid grid-cols-2 gap-3">
            {byClass.get(level)!.map((q) => (
              <li key={q.id}>
                <Link prefetch={false} href={`/student/quizzes/${q.id}`} className="btn btn-quiet w-full">{pick(q.subject, locale)}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
