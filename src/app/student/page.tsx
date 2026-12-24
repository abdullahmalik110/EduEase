import type { Metadata } from "next";
import { StudentApp } from "@/components/apps/StudentApp";

export const metadata: Metadata = { title: "EduEase for students" };

export default function Page() {
  return <StudentApp />;
}
