import type { Metadata } from "next";
import { NgoApp } from "@/components/apps/NgoApp";

export const metadata: Metadata = { title: "EduEase for NGOs" };

export default function Page() {
  return <NgoApp />;
}
