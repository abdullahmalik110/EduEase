import { GraduationCap, Landmark, School, Sprout } from "lucide-react";
import type { Portal } from "@/lib/types";

export const PORTALS: Record<Portal, { label: string; title: string; note: string; tint: string; Icon: typeof School }> = {
  student: { label: "Student", title: "Student sign in", note: "Passport, marks, quizzes and support", tint: "bg-mint text-leaf-deep", Icon: GraduationCap },
  school: { label: "School", title: "School sign in", note: "Marks, register, complaints and reviews", tint: "bg-lilac text-[#473a9e]", Icon: School },
  government: { label: "Government", title: "Government sign in", note: "Every school, request, complaint and payment", tint: "bg-sky-tint text-[#0d4f86]", Icon: Landmark },
  foundation: { label: "Foundation", title: "Foundation sign in", note: "Fund groups of verified students", tint: "bg-amber-tint text-amber-ink", Icon: Sprout },
};
