import type { Metadata } from "next";
import { EmployerApp } from "@/components/apps/EmployerApp";

export const metadata: Metadata = { title: "EduEase for employers" };

export default function Page() {
  return <EmployerApp />;
}
