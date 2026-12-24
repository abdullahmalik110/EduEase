import { accountById } from "@/data/schools";
import { useApp } from "@/lib/store";

/** The signed-in employer with its own jobs and applications, and nobody else's. */
export function useEmployer() {
  const { state } = useApp();
  const id = accountById(state.account!).employerId!;
  const jobs = state.jobs.filter((j) => j.employerId === id);
  const applications = state.applications.filter((a) => a.status !== "withdrawn" && jobs.some((j) => j.id === a.jobId));
  return { employer: state.employers[id], jobs, applications };
}
