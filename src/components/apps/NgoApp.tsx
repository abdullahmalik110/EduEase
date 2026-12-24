"use client";

import { GivingView } from "../foundation/GivingView";
import { GroupsView } from "../foundation/GroupsView";
import { LedgerView } from "../foundation/LedgerView";
import { AppShell, type Views } from "../shell/AppShell";

const VIEWS: Views = { giving: GivingView, groups: GroupsView, ledger: LedgerView };

export function NgoApp() {
  return <AppShell portal="foundation" views={VIEWS} />;
}
