"use client";

import { ComplaintsView } from "../government/ComplaintsView";
import { DistrictView } from "../government/DistrictView";
import { FundingView } from "../government/FundingView";
import { InsightsView } from "../government/InsightsView";
import { JobsDeskView } from "../government/JobsDeskView";
import { RequestsView } from "../government/RequestsView";
import { RewardsDeskView } from "../government/RewardsDeskView";
import { RiskView } from "../government/RiskView";
import { SchoolsView } from "../government/SchoolsView";
import { StudentsView } from "../government/StudentsView";
import { AppShell, type Views } from "../shell/AppShell";
import { StaffSettingsView } from "../settings/StaffSettingsView";

export const VIEWS: Views = { settings: StaffSettingsView, district: DistrictView, risk: RiskView, insights: InsightsView, requests: RequestsView, "rewards-desk": RewardsDeskView, schools: SchoolsView, students: StudentsView, "jobs-desk": JobsDeskView, complaints: ComplaintsView, funding: FundingView };

export function GovernmentApp() {
  return <AppShell portal="government" views={VIEWS} />;
}
