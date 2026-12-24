import type { Metadata } from "next";
import { SchoolApp } from "@/components/apps/SchoolApp";

export const metadata: Metadata = { title: "EduEase for schools" };

export default function Page() {
  return <SchoolApp />;
}
