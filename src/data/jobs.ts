import { DAY, HOUR } from "@/lib/format";
import type { Employer, EmployerId, Job, JobApplication } from "@/lib/types";

/** Every employer, job and applicant here is invented. */

/** Work through EduEase is for adults only. */
export const MIN_JOB_AGE = 18;

export const seedEmployers = (): Record<EmployerId, Employer> => ({
  library: { id: "library", name: "Punjab Public Libraries", kind: "Public body", area: "Lahore", status: "verified", proof: "Government department record" },
  chenab: { id: "chenab", name: "Chenab Softworks", kind: "Software house", area: "Gulberg, Lahore", status: "verified", proof: "Company registration and tax number" },
  ravi: { id: "ravi", name: "Ravi Print House", kind: "Printing company", area: "Shahdara, Lahore", status: "review", proof: "Company registration uploaded, tax number missing" },
});

export function seedJobs(now: number): Job[] {
  return [
    { id: "library-job", employerId: "library", title: "Digital Library Assistant", place: "Lahore", pay: 24_000, hours: "20 hours a week", minClass: 12, strength: "service", summary: "Help visitors use computers and online learning. Hours fit around college.", status: "open", at: now - 6 * DAY, closesAt: now + 9 * DAY },
    { id: "tester-job", employerId: "chenab", title: "Junior App Tester", place: "Gulberg, or from home", pay: 30_000, hours: "15 hours a week", minClass: 12, strength: "science", summary: "Try new apps, write down what breaks and learn how software is made. Training given.", status: "open", at: now - 3 * DAY, closesAt: now + 16 * DAY },
    { id: "urdu-job", employerId: "chenab", title: "Urdu Content Helper", place: "From home", pay: 18_000, hours: "10 hours a week", minClass: 12, strength: "language", summary: "Check that app text reads well in Urdu and English.", status: "review", at: now - 5 * HOUR, closesAt: now + 20 * DAY },
    { id: "print-job", employerId: "ravi", title: "Evening Press Helper", place: "Shahdara", pay: 22_000, hours: "36 hours a week, evenings", minClass: 10, summary: "Load paper and pack orders in the evening shift.", status: "review", at: now - 9 * HOUR, closesAt: now + 12 * DAY },
  ];
}

export function seedApplications(now: number): JobApplication[] {
  const make = (n: number, jobId: string, name: string, classLabel: string, average: number, strengths: string[], records: string[], hours: number, latestSchool?: string): JobApplication => ({
    id: `JA-${300 + n}`, jobId, name, classLabel, average, strengths, records, latestSchool, status: "sent", at: now - hours * HOUR,
    events: [{ at: now - hours * HOUR, actor: "Student", text: "Applied with the Verified CV" }],
  });
  return [
    make(1, "library-job", "Usman Farooq", "ICS, second year", 78, ["Digital skills: Strong", "Helping and leading: Strong"], ["ICS Part I result, 77%", "Digital literacy, level 2"], 40, "ICS Part II, Govt. Degree College, Township"),
    make(2, "library-job", "Laiba Shahid", "FA, second year", 83, ["Languages and speaking: Strong", "Helping and leading: Strong", "Steady effort: Strong"], ["FA Part I result, 82%", "School library monitor, one year"], 22, "FA Part II, Govt. Girls Degree College, Shadbagh"),
    make(3, "tester-job", "Haris Mehmood", "ICS, second year", 81, ["Science and Maths: Strong", "Digital skills: Standout"], ["ICS Part I result, 80%", "Python basics certificate"], 15, "ICS Part II, Govt. Degree College, Gulberg"),
  ];
}
