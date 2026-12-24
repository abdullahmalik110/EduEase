"use client";

import { AppShell, type Views } from "../shell/AppShell";
import { ClassesView } from "../staff/ClassesView";
import { ConcernsView } from "../staff/ConcernsView";
import { FeedbackView } from "../staff/FeedbackView";
import { OverviewView } from "../staff/OverviewView";
import { QuizChecksView } from "../staff/QuizChecksView";

const VIEWS: Views = { overview: OverviewView, classes: ClassesView, concerns: ConcernsView, feedback: FeedbackView, checks: QuizChecksView };

export function SchoolApp() {
  return <AppShell portal="school" views={VIEWS} />;
}
