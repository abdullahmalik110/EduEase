import type { Metadata } from "next";
import { GuardianApp } from "@/components/apps/GuardianApp";

export const metadata: Metadata = { title: "EduEase for parents" };

export default function Page() {
  return <GuardianApp />;
}
