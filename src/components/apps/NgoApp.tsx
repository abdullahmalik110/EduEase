"use client";

import { GivingView } from "../foundation/GivingView";
import { GroupsView } from "../foundation/GroupsView";
import { ImpactView } from "../foundation/ImpactView";
import { LedgerView } from "../foundation/LedgerView";
import { AppShell, type Views } from "../shell/AppShell";
import { StaffSettingsView } from "../settings/StaffSettingsView";

export const VIEWS: Views = { settings: StaffSettingsView, giving: GivingView, impact: ImpactView, groups: GroupsView, ledger: LedgerView };

export function NgoApp() {
  return <AppShell portal="foundation" views={VIEWS} />;
}
