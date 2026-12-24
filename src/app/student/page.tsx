import { getTranslations } from "next-intl/server";
import { ConsentCard } from "@/components/consent-card";
import { ProfileView } from "@/components/profile-view";
import { Notice, type Search } from "@/components/ui";
import { getDb } from "@/db";
import { studentProfile } from "@/server/results";
import { requireRole } from "@/server/session";

export default async function StudentHome({ searchParams }: { searchParams: Search }) {
  const actor = await requireRole("student");
  const t = await getTranslations("profile");
  const { consentLink } = await searchParams;
  const profile = studentProfile(getDb(), actor, actor.studentId);
  const consent = <ConsentCard actor={actor} link={typeof consentLink === "string" ? consentLink : undefined} />;
  return (
    <>
      <div>
        <h1>{profile.name}</h1>
        <p className="text-soft"><bdi>{t("classLevel", { level: profile.classLevel })}</bdi> · <bdi>{profile.school}</bdi></p>
      </div>
      <Notice search={searchParams} />
      {consentLink && consent}
      <ProfileView profile={profile} />
      {!consentLink && consent}
    </>
  );
}
