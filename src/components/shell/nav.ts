import { Award, Banknote, CalendarX, Inbox, Briefcase, ChartColumn, Settings, Sprout, TriangleAlert, ClipboardCheck, FileCheck, Gift, HandHeart, IdCard, LayoutDashboard, MessageSquareWarning, NotebookPen, Route, School, ScrollText, Sparkles, Star, UsersRound } from "lucide-react";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import type { ViewId } from "@/lib/types";

export const NAV: Record<ViewId, { label: string; Icon: typeof IdCard }> = {
  passport: { label: "Profile", Icon: IdCard },
  pathways: { label: "Pathways", Icon: Route },
  school: { label: "School", Icon: School },
  rewards: { label: "Rewards", Icon: Gift },
  companion: { label: "Ask AI", Icon: Sparkles },
  programmes: { label: "Programs", Icon: Award },
  support: { label: "Support", Icon: HandHeart },
  settings: { label: "Settings", Icon: Settings },
  overview: { label: "Overview", Icon: LayoutDashboard },
  watch: { label: "Needs help", Icon: TriangleAlert },
  classes: { label: "Class", Icon: NotebookPen },
  concerns: { label: "Complaints", Icon: MessageSquareWarning },
  feedback: { label: "Reviews", Icon: Star },
  checks: { label: "Verify", Icon: ClipboardCheck },
  district: { label: "District", Icon: LayoutDashboard },
  insights: { label: "Insights", Icon: ChartColumn },
  requests: { label: "Requests", Icon: FileCheck },
  "rewards-desk": { label: "Rewards", Icon: Gift },
  schools: { label: "Schools", Icon: School },
  students: { label: "Students", Icon: UsersRound },
  "jobs-desk": { label: "Jobs", Icon: Briefcase },
  complaints: { label: "Problems", Icon: MessageSquareWarning },
  funding: { label: "Funding", Icon: Banknote },
  giving: { label: "My giving", Icon: LayoutDashboard },
  impact: { label: "Impact", Icon: Sprout },
  groups: { label: "Groups", Icon: UsersRound },
  ledger: { label: "Ledger", Icon: ScrollText },
  hiring: { label: "Overview", Icon: LayoutDashboard },
  principal: { label: "School", Icon: School },
  risk: { label: "At risk", Icon: TriangleAlert },
  teachers: { label: "Teachers", Icon: UsersRound },
  issues: { label: "Issues", Icon: Inbox },
  child: { label: "My child", Icon: HandHeart },
  messages: { label: "Messages", Icon: MessageSquareWarning },
  leave: { label: "Leave", Icon: CalendarX },
  applicants: { label: "Applicants", Icon: UsersRound },
  posts: { label: "My jobs", Icon: Briefcase },
};

/** Views with something new or something to decide. They get a red dot. */
export function useWaiting(): Partial<Record<ViewId, boolean>> {
  const { state, portal } = useApp();
  if (portal === "student") return Object.fromEntries(state.news[state.studentId].filter((v) => v !== state.view).map((v) => [v, true]));
  const { id: school, roster } = schoolOf(state);
  return {
    checks: state.quizChecks.some((c) => c.status === "held" && state.students[c.studentId].schoolId === school) || state.claims.some((c) => c.status === "waiting" && roster.some((p) => p.id === c.personId)),
    classes: state.orders.some((o) => (o.status === "ready" || o.status === "approved") && o.studentId && state.students[o.studentId].schoolId === school),
    concerns: state.complaints.some((c) => c.handler === "school" && c.status === "sent" && c.schoolId === school),
    requests: state.cases.some((c) => c.studentId && c.status === "review"),
    "rewards-desk": state.orders.some((o) => o.status === "review"),
    "jobs-desk": state.jobs.some((j) => j.status === "review") || Object.values(state.employers).some((e) => e.status === "review"),
    complaints: state.complaints.some((c) => c.handler === "district" && c.status === "sent"),
    groups: state.cases.some((c) => c.studentId && c.kind === "hardship" && c.status === "approved"),
    applicants: state.applications.some((a) => a.status === "sent" && a.studentId),
  };
}
