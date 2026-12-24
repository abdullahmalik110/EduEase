import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Empty, Notice, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { rejectionsFor, studentsForTeacher } from "@/server/results";
import { requireRole } from "@/server/session";

export default async function TeacherHome({ searchParams }: { searchParams: Search }) {
  const actor = await requireRole("teacher");
  const [t, p] = await Promise.all([getTranslations("teacher"), getTranslations("profile")]);
  const list = studentsForTeacher(getDb(), actor);
  const rejections = rejectionsFor(getDb(), actor);
  return (
    <>
      <h1>{t("title")}</h1>
      <Notice search={searchParams} />
      {!actor.verified && rejections.length === 0 && <p className="rounded-lg bg-warn-bg p-4 text-warn">{t("notVerified")}</p>}
      {rejections.map((reason) => <p key={reason} className="rounded-lg bg-bad-bg p-4 text-bad">{t("rejected")} <bdi>{reason}</bdi></p>)}
      {actor.verified && list.length === 0 && <Empty>{t("none")}</Empty>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((s) => (
          <li key={s.id}>
            <Link prefetch={false} href={`/teacher/students/${s.id}`} className="card flex items-center justify-between gap-2 no-underline hover:border-brand">
              <span>
                <span className="block font-semibold">{s.name}</span>
                <span className="text-sm text-soft">{p("classLevel", { level: s.classLevel })}</span>
              </span>
              <span className="text-xl font-bold tabular-nums">{s.average === null ? "" : `${s.average}%`}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
