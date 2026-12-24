import type { ApplicationStatus, Job } from "@/lib/types";
import type { PillTone } from "../ui/Pill";

export const JOB_STATUS: Record<ApplicationStatus, { label: string; tone: PillTone }> = {
  sent: { label: "Applied", tone: "sky" },
  shortlisted: { label: "Shortlisted", tone: "iris" },
  interview: { label: "Interview", tone: "amber" },
  hired: { label: "Job offered", tone: "leaf" },
  declined: { label: "Not chosen", tone: "rose" },
  withdrawn: { label: "Withdrawn", tone: "plain" },
};

export const POST_STATUS: Record<Job["status"], { label: string; tone: PillTone }> = {
  review: { label: "Waiting for approval", tone: "amber" },
  open: { label: "Open", tone: "leaf" },
  closed: { label: "Closed", tone: "plain" },
  refused: { label: "Taken down", tone: "rose" },
};
