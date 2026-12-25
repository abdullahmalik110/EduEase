"use client";

import { CompanionOrb } from "../agent/CompanionOrb";
import { CompanionView } from "../agent/CompanionView";
import { OpportunityPopup } from "../agent/OpportunityPopup";
import { TraceDrawer } from "../agent/TraceDrawer";
import { PassportView } from "../passport/PassportView";
import { PathwaysView } from "../pathways/PathwaysView";
import { ProgrammesView } from "../agent/ProgrammesView";
import { RewardsView } from "../rewards/RewardsView";
import { SchoolView } from "../school/SchoolView";
import { SettingsView } from "../settings/SettingsView";
import { AppShell, type Views } from "../shell/AppShell";
import { SupportView } from "../support/SupportView";

export const VIEWS: Views = { passport: PassportView, pathways: PathwaysView, school: SchoolView, rewards: RewardsView, companion: CompanionView, programmes: ProgrammesView, support: SupportView, settings: SettingsView };

export function StudentApp() {
  return <AppShell portal="student" views={VIEWS} extras={<><CompanionOrb /><OpportunityPopup /><TraceDrawer /></>} />;
}
