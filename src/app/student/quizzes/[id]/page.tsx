import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { QuizForm } from "@/components/quiz-form";
import { getDb } from "@/db";
import { pick } from "@/lib/l10n";
import { quizForStudent } from "@/server/quizzes";
import { requireRole } from "@/server/session";

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireRole("student");
  const quiz = quizForStudent(getDb(), Number((await params).id));
  if (!quiz) notFound();
  const [t, p, locale] = await Promise.all([getTranslations("quiz"), getTranslations("profile"), getLocale()]);
  return (
    <>
      <div>
        <h1>{pick(quiz.subject, locale)}</h1>
        <p className="text-soft">{p("classLevel", { level: quiz.classLevel })} · {t("count", { count: quiz.questions.length })}</p>
      </div>
      <QuizForm
        studentId={actor.studentId}
        quizId={quiz.id}
        questions={quiz.questions.map((q) => ({ id: q.id, prompt: pick(q.prompt, locale), options: q.options.map((o) => pick(o, locale)) }))}
        text={{ send: t("send"), sending: t("sending"), waiting: t("waiting"), refused: t("refused"), missing: t("missing"), retry: t("retry"), saved: t("saved") }}
      />
      <noscript>{t("needsScript")}</noscript>
    </>
  );
}
