"use client";

import { AppShell, type Views } from "../shell/AppShell";
import { StaffSettingsView } from "../settings/StaffSettingsView";
import { ClassesView } from "../staff/ClassesView";
import { ConcernsView } from "../staff/ConcernsView";
import { FeedbackView } from "../staff/FeedbackView";
import { OverviewView } from "../staff/OverviewView";
import { VerifyView } from "../staff/VerifyView";
import { WatchView } from "../staff/WatchView";

export const VIEWS: Views = { settings: StaffSettingsView, overview: OverviewView, watch: WatchView, classes: ClassesView, concerns: ConcernsView, feedback: FeedbackView, checks: VerifyView };

export function SchoolApp() {
  return <AppShell portal="school" views={VIEWS} />;
}
