"use client";

import { ApplicantsView } from "../employer/ApplicantsView";
import { HiringView } from "../employer/HiringView";
import { PostsView } from "../employer/PostsView";
import { AppShell, type Views } from "../shell/AppShell";

const VIEWS: Views = { hiring: HiringView, applicants: ApplicantsView, posts: PostsView };

export function EmployerApp() {
  return <AppShell portal="employer" views={VIEWS} />;
}
