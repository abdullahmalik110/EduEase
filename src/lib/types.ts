export type StudentView = "passport" | "pathways" | "school" | "companion" | "support";
export type StaffView = "classes" | "concerns" | "feedback" | "checks";
export type ViewId = StudentView | StaffView;
export type PortalTab = "request" | "government" | "foundation";

export type StudentId = "hamza" | "ayesha";
export type StaffId = "staff-township" | "staff-samanabad";
export type AccountId = StudentId | StaffId;
export type SchoolId = "township" | "samanabad";

export type RecordKind = "exam" | "attendance" | "certificate" | "quiz";

/** The part of a record that is signed. Changing any field breaks the signature. */
export interface RecordClaim {
  id: string;
  subject: string;
  kind: RecordKind;
  title: string;
  issuer: string;
  result: string;
  /** Percentage used by the eligibility rules, when the record carries one. */
  percent?: number;
  issuedAt: number;
}

export interface SignedRecord extends RecordClaim {
  signature: string;
}

export interface Student {
  id: StudentId;
  name: string;
  /** 13 digits: the B-Form number stays the same when it becomes a CNIC at 18. */
  nationalId: string;
  /** Machine readable name on the passport card. */
  mrzName: string;
  dateOfBirth: number;
  classLevel: number;
  classLabel: string;
  school: string;
  schoolId: SchoolId;
  district: string;
  incomeMonthly: number;
  attendance: number;
  sciencePercent: number;
  guardian: { name: string; relation: string; phoneMasked: string };
  cohortId: string;
  goalId: GoalId;
  records: RecordClaim[];
  ledger: PointEntry[];
}

export interface PointEntry {
  id: string;
  label: string;
  detail: string;
  kind: "grade" | "attendance" | "quiz" | "certificate" | "redeem";
  points: number;
  at: number;
}

export interface Reward {
  id: string;
  title: string;
  detail: string;
  cost: number;
}

export type HardshipReason = "guardian-loss" | "child-labour" | "income-shock" | "illness";

export type RuleField = "classLevel" | "score" | "science" | "points" | "attendance" | "age" | "income" | "need";

export interface Rule {
  field: RuleField;
  op: "min" | "max" | "between" | "includes";
  value: number | [number, number] | HardshipReason[];
}

export interface Programme {
  id: string;
  title: string;
  provider: string;
  kind: "aid" | "scholarship" | "grant" | "job";
  award: string;
  awardNote: string;
  summary: string;
  closesInDays: number;
  /** Higher shows first when several match. */
  priority: number;
  highStakes: boolean;
  tuition: number;
  stipend: number;
  rules: Rule[];
}

export interface RuleResult {
  field: RuleField;
  label: string;
  needed: string;
  actual: string;
  pass: boolean;
}

export interface MatchResult {
  programme: Programme;
  results: RuleResult[];
  eligible: boolean;
  failed: number;
}

export type CaseStatus = "review" | "visit" | "approved" | "funded" | "withdrawn";

export interface CaseEvent {
  at: number;
  text: string;
  actor: string;
}

export interface SupportCase {
  id: string;
  ticket: string;
  kind: "hardship" | "application";
  programmeId: string;
  programmeTitle: string;
  /** Set only for the two demo students. Other rows are anonymous seed cases. */
  studentId?: StudentId;
  maskedName: string;
  classLabel: string;
  area: string;
  tag: string;
  tier: "Tier 1" | "Tier 2" | "Merit";
  /** Sealed reason. Reading it writes a line to the case history. */
  sealed?: string;
  revealed: boolean;
  tuition: number;
  stipend: number;
  status: CaseStatus;
  createdAt: number;
  dueAt: number;
  events: CaseEvent[];
}

export interface SchoolTask {
  id: string;
  kind: "verification" | "grievance";
  title: string;
  detail: string;
  school: string;
  dueAt: number;
  status: "open" | "escalated" | "done";
}

export interface Cohort {
  id: string;
  title: string;
  area: string;
  detail: string;
  students: number;
  funded: number;
  averageScore: number;
  tuitionPerTerm: number;
  stipendPerTerm: number;
}

export interface FundingClaim {
  index: number;
  at: number;
  foundation: string;
  cohortId: string;
  students: number;
  tuition: number;
  stipend: number;
  prev: string;
}

export interface FundingBlock extends FundingClaim {
  hash: string;
}

export type SubjectId = "physics9" | "maths9" | "chemistry9" | "biology12" | "physics12";

export interface QuizQuestion {
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  why: string;
}

export interface Quiz {
  id: SubjectId;
  classLevel: number;
  subject: string;
  scope: string;
  questions: QuizQuestion[];
}

export type GoalId = "doctor" | "ai" | "civil" | "technician";

export interface CareerNode {
  id: string;
  title: string;
  note: string;
  duration: string;
  subjects: string[];
  target: number;
  entry: string;
  about: string;
  alt?: boolean;
}

export interface CareerGoal {
  id: GoalId;
  title: string;
  tagline: string;
  /** Top to bottom. Each inner list is one row of the tree. */
  levels: CareerNode[][];
  links: [string, string][];
}

export type AgentStageId = "triage" | "matching" | "workflow";

export interface TraceLine {
  text: string;
  tone: "info" | "good" | "warn" | "mask";
}

export interface AgentStage {
  id: AgentStageId;
  name: string;
  lines: TraceLine[];
  outcome: string;
  /** The final stage ends with a person, not a machine decision. */
  escalated?: boolean;
}

export interface Triage {
  reasons: HardshipReason[];
  wants: ("support" | "scholarships" | "job" | "career" | "quiz" | "complaint")[];
  statedClass?: number;
  urgency: "Urgent" | "Raised" | "Routine";
  safety: boolean;
  sensitive: string[];
}

export interface AgentRun {
  id: string;
  mode: "ask" | "apply";
  /** The request with sensitive phrases masked. The raw text is never stored. */
  request: string;
  studentId: StudentId;
  stages: AgentStage[];
  /** How many trace lines have been shown, across all stages. */
  cursor: number;
  committed: boolean;
  newCase?: SupportCase;
  existingCaseId?: string;
  matches: string[];
  nearMisses: string[];
  reply: string;
  safety: boolean;
  suggestView?: StudentView;
}

export interface Teacher {
  id: string;
  name: string;
}

export interface Course {
  id: string;
  subject: string;
  teacher: Teacher;
  /** The unit being taught now. */
  unit: string;
  unitsDone: number;
  unitsTotal: number;
}

export interface School {
  id: SchoolId;
  name: string;
  area: string;
  className: string;
  head: string;
  staff: { id: StaffId; name: string; role: string };
  courses: Course[];
  /** Everyone in the class, demo student included. */
  roster: { id: string; name: string }[];
  /** Start times of the day, in 24-hour form. */
  periods: string[];
  /** Course ids by weekday, Monday first. */
  timetable: string[][];
  studentCount: number;
}

export interface Mark {
  id: string;
  personId: string;
  courseId: string;
  title: string;
  got: number;
  of: number;
  at: number;
}

export type Presence = "present" | "late" | "absent";

export interface Homework {
  id: string;
  schoolId: SchoolId;
  courseId: string;
  title: string;
  dueAt: number;
}

export interface Notice {
  id: string;
  schoolId: SchoolId;
  title: string;
  body: string;
  at: number;
}

export type SchoolAspect = "teaching" | "safety" | "cleanliness" | "facilities";

export interface SchoolReview {
  id: string;
  schoolId: SchoolId;
  /** Kept so a student can edit their own review. Never shown to the school. */
  author?: StudentId;
  ratings: Record<SchoolAspect, number>;
  comment: string;
  at: number;
}

export interface TeacherRating {
  teacherId: string;
  author?: StudentId;
  clear: number;
  respectful: number;
}

export type ComplaintKind = "teaching" | "fees" | "facilities" | "records" | "safety" | "conduct";
export type ComplaintStatus = "sent" | "working" | "answered" | "closed";

export interface Complaint {
  id: string;
  schoolId: SchoolId;
  studentId?: StudentId;
  kind: ComplaintKind;
  detail: string;
  hideName: boolean;
  authorName: string;
  /** Safety and staff conduct go past the school, straight to the district officer. */
  handler: "school" | "district";
  status: ComplaintStatus;
  dueAt: number;
  events: CaseEvent[];
}

export type WatchKind =
  | "left" | "fullscreen" | "camera" | "microphone" | "noface" | "people" | "phone" | "away" | "voice" | "copy" | "screen" | "fast";

export interface WatchEvent {
  kind: WatchKind;
  /** Seconds since the quiz began. */
  second: number;
  weight: number;
}

/** The record of one supervised attempt. It holds times and reasons, never pictures or sound. */
export interface QuizCheck {
  id: string;
  studentId: StudentId;
  subject: SubjectId;
  correct: number;
  total: number;
  questions: string[];
  events: WatchEvent[];
  stopped: boolean;
  /** "clear" was counted at once. "held" waits for a teacher. */
  status: "clear" | "held" | "accepted" | "retake";
  points: number;
  at: number;
}
