import { Briefcase, GraduationCap, HeartHandshake, Landmark, School, Sprout } from "lucide-react";
import type { Portal } from "@/lib/types";

interface PortalInfo {
  /** Shown beside the logo, so nobody mistakes one app for another. */
  label: string;
  title: string;
  note: string;
  /** Who the sign-in page is for. */
  who: string;
  tint: string;
  Icon: typeof School;
}

export const PORTALS: Record<Portal, PortalInfo> = {
  student: { label: "Student", title: "Sign in to EduEase", note: "One profile for your school, your results and the help you qualify for.", who: "Student sign in", tint: "bg-mint text-leaf-deep", Icon: GraduationCap },
  guardian: { label: "Guardian", title: "EduEase for parents", note: "Follow your child: attendance, marks, homework, notices and every text the school sends.", who: "Parent sign in", tint: "bg-mint text-leaf-deep", Icon: HeartHandshake },
  school: { label: "School", title: "EduEase for schools", note: "Verify certificates and quizzes, add marks, take the register and answer complaints.", who: "Staff sign in", tint: "bg-mint text-leaf-deep", Icon: School },
  government: { label: "Government", title: "EduEase for government", note: "Solve problems, see student records, and decide requests, rewards and jobs.", who: "Officer sign in", tint: "bg-mint text-leaf-deep", Icon: Landmark },
  foundation: { label: "NGO", title: "EduEase for NGOs", note: "Fund groups of verified students and see where every rupee went.", who: "NGO sign in", tint: "bg-mint text-leaf-deep", Icon: Sprout },
  employer: { label: "Employers", title: "EduEase for employers", note: "Post a job and hire young people with checked school records.", who: "Employer sign in", tint: "bg-mint text-leaf-deep", Icon: Briefcase },
};
