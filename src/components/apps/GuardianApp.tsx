"use client";

import { ChildView } from "../guardian/ChildView";
import { MessagesView } from "../guardian/MessagesView";
import { LeaveView } from "../guardian/LeaveView";
import { AppShell, type Views } from "../shell/AppShell";
import { StaffSettingsView } from "../settings/StaffSettingsView";

export const VIEWS: Views = { child: ChildView, messages: MessagesView, leave: LeaveView, settings: StaffSettingsView };

export function GuardianApp() {
  return <AppShell portal="guardian" views={VIEWS} />;
}
