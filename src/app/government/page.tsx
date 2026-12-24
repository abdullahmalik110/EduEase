import type { Metadata } from "next";
import { GovernmentApp } from "@/components/apps/GovernmentApp";

export const metadata: Metadata = { title: "EduEase Government" };

export default function Page() {
  return <GovernmentApp />;
}
