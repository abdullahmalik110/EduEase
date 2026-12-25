export type StudentView = "passport" | "pathways" | "school" | "rewards" | "companion" | "programmes" | "support" | "settings";
export type StaffView = "settings" | "overview" | "watch" | "classes" | "concerns" | "feedback" | "checks" | "principal" | "teachers" | "issues";
export type GovernmentView = "settings" | "district" | "risk" | "insights" | "requests" | "rewards-desk" | "schools" | "students" | "jobs-desk" | "complaints" | "funding";
export type FoundationView = "settings" | "giving" | "impact" | "groups" | "ledger";
export type EmployerView = "settings" | "hiring" | "applicants" | "posts";
export type GuardianView = "settings" | "child" | "messages" | "leave";
export type ViewId = StudentView | StaffView | GovernmentView | FoundationView | EmployerView | GuardianView;

/** One app with six roles. Each role has its own address, sign-in and dashboard. */
export type Portal = "student" | "guardian" | "school" | "government" | "foundation" | "employer";

export type StudentId = "hamza" | "ayesha";
export type StaffId = "staff-township" | "staff-samanabad" | "head-township" | "head-samanabad";
export type OfficeId = "gov-lahore" | "gov-cases";
export type FoundationId = "org-roshan" | "org-taleem";
export type EmployerId = "library" | "chenab" | "ravi";
export type HirerId = "job-library" | "job-chenab";
/** A parent or guardian who follows one child. */
export type GuardianId = "parent-hamza" | "parent-ayesha";
export type AccountId = StudentId | GuardianId | StaffId | OfficeId | FoundationId | HirerId;

export interface Account {
  id: AccountId;
  portal: Portal;
  name: string;
  role: string;
  /** Set for students and school staff. */
  schoolId?: SchoolId;
  /** The office or foundation the person works for. */
  org?: string;
  employerId?: EmployerId;
  /** For a guardian: the child they follow. */
  childId?: StudentId;
}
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

/** A certificate a student asks the school to verify. */
export interface ProofClaim {
  id: string;
  personId: string;
  title: string;
  issuer: string;
  at: number;
  status: "waiting" | "verified" | "refused";
  reason?: string;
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
  guardian: { name: string; relation: string; phoneMasked: string; /** Demo CNIC, for the simulated check of who owns the alert number. */ cnic: string };
  cohortId: string;
  goalId: FieldId;
  /** Where the student stands on the career tree. */
  stopId: string;
  records: RecordClaim[];
  ledger: PointEntry[];
}

export interface PointEntry {
  id: string;
  label: string;
  detail: string;
  kind: "grade" | "attendance" | "unit" | "quiz" | "certificate" | "redeem" | "refund";
  points: number;
  at: number;
}

export type PointRuleId =
  | "onTime" | "unitClasses" | "unitDone" | "month" | "test70" | "test80" | "test90" | "quizRight" | "quizBonus"
  | "certificate" | "year80" | "year90" | "first" | "second";
/** Points for a board result from this percentage up, until the next band. */
export interface BoardBand { from: number; points: number }
export type PointRules = Record<PointRuleId, number>;

export interface Reward {
  id: string;
  tier: "small" | "fees" | "big";
  title: string;
  detail: string;
  /** Price in points, which is also its price in rupees. */
  cost: number;
  stock: number;
  limit: "many" | "month" | "once";
  minAverage?: number;
  minClass?: number;
  minAge?: number;
  specs?: string[];
  open: boolean;
}

export type OrderStatus = "ready" | "review" | "approved" | "declined" | "given";

export interface RewardOrder {
  id: string;
  rewardId: string;
  title: string;
  cost: number;
  studentId?: StudentId;
  maskedName: string;
  classLabel: string;
  average: number;
  status: OrderStatus;
  at: number;
  dueAt: number;
  events: CaseEvent[];
}

export interface Employer {
  id: EmployerId;
  name: string;
  kind: string;
  area: string;
  /** What the officer checks before the employer may post. */
  proof: string;
  status: "review" | "verified" | "refused";
}

export interface Job {
  id: string;
  employerId: EmployerId;
  title: string;
  place: string;
  /** Rupees a month. */
  pay: number;
  hours: string;
  minClass: number;
  /** A strength the job asks for at Strong or above. Points never decide who can apply. */
  strength?: StrengthArea;
  summary: string;
  /** Students see a job only while it is open. */
  status: "review" | "open" | "closed" | "refused";
  at: number;
  closesAt: number;
}

export type ApplicationStatus = "sent" | "shortlisted" | "interview" | "hired" | "declined" | "withdrawn";

/** What an employer sees. It holds no ID number, address, income or support need. */
export interface JobApplication {
  id: string;
  jobId: string;
  studentId?: StudentId;
  name: string;
  classLabel: string;
  average: number;
  /** Strong areas only, each with its level. */
  strengths: string[];
  /** The student chose not to show their strengths to employers. */
  strengthsHidden?: boolean;
  /** The latest class and school only. Older years and gaps are never sent. */
  latestSchool?: string;
  records: string[];
  status: ApplicationStatus;
  at: number;
  events: CaseEvent[];
}

export type HardshipReason = "guardian-loss" | "child-labour" | "income-shock" | "illness";

/** Areas of a strengths profile, read from verified records. See src/lib/strengths.ts. */
export type StrengthArea = "science" | "language" | "digital" | "service" | "steady";

export type RuleField = "classLevel" | "score" | "science" | "strength" | "attendance" | "age" | "income" | "need";

export interface Rule {
  field: RuleField;
  op: "min" | "max" | "between" | "includes";
  value: number | [number, number] | HardshipReason[] | { area: StrengthArea; level: number };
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

export type CaseStatus = "review" | "visit" | "approved" | "funded" | "declined" | "withdrawn";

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

export type FieldId = "health" | "computing" | "engineering" | "business" | "law" | "teaching" | "trades";

/** One place a student can be: a school group, a degree or a job. */
export interface CareerStop {
  id: string;
  /** 0 is classes 9 and 10, 1 is after matric, 2 is a degree or training, 3 is work. */
  level: 0 | 1 | 2 | 3;
  title: string;
  note: string;
  duration: string;
  subjects: string[];
  about: string;
  /** Merit Points to aim for in EduEase. Not an admission rule. */
  target: number;
}

export interface RuleSource {
  label: string;
  url: string;
  /** "official" is the body's own page. "news" is a press report of its decision. */
  kind: "official" | "news";
}

export interface CareerRoute {
  from: string;
  to: string;
  /** "switch" changes field and needs an extra step. */
  how: "direct" | "test" | "switch";
  needs: string;
  /** Left out when it is the usual route and each college sets its own marks. */
  source?: RuleSource;
}

export interface ClosedRoute {
  from: string;
  to: string;
  why: string;
  source: RuleSource;
}

export interface CareerField {
  id: FieldId;
  title: string;
  tagline: string;
  /** The jobs this field leads to. The tree shows every route that reaches one of them. */
  ends: string[];
  /** Other exits worth showing from the same tree. */
  exits?: string[];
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
  /** The same answer in Urdu, shown when the app is in Urdu or the student wrote in Urdu script. */
  replyUr?: string;
  /** True when the student wrote in Urdu script, so the answer comes back in Urdu whatever the app language. */
  wroteUrdu?: boolean;
  safety: boolean;
  suggestView?: StudentView;
}

/** Written each time an officer opens a student's record. The student sees it too. */
export interface RecordAccess {
  id: string;
  personId: string;
  actor: string;
  reason: string;
  at: number;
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

export type Urgency = "emergency" | "high" | "medium" | "low";

/** A photo or video sent with a complaint. The file itself is kept by src/lib/evidence.ts. */
export interface Evidence { id: string; kind: "photo" | "video" }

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
  urgency: Urgency;
  urgencyWhy: string[];
  /** The AI suggests a level. Once a person changes it, their choice stands. */
  urgencyBy: "ai" | "person";
  evidence: Evidence[];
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

/** What a student may change about their own account. Signed records, name and school are not here, because they can't change. */
export interface StudentPrefs {
  /** Employers who get an application see the student's strong areas. */
  shareStrengths: boolean;
  /** New matches pop up by themselves. */
  popups: boolean;
  /** The number for alerts, kept masked. Empty when not given. */
  phone: string;
  /** Who the alert number is registered to, once a code and the guardian's CNIC have confirmed it. Simulated in this demo. */
  phoneOwner?: string;
  phoneCheckedAt?: number;
  /** Extra courses the student would like to take, in their own words or from the suggestions. */
  wishCourses?: string[];
}

/** A text message to a guardian. Simulated in the prototype: it is recorded here and never sent. */
export interface GuardianMessage {
  id: string;
  /** Set when the student has an EduEase account, so they can see what was sent about them. */
  studentId?: StudentId;
  personId: string;
  /** The student's first name, for the school's list. */
  name: string;
  /** Masked number, or where the number comes from. */
  to: string;
  text: string;
  at: number;
  /** Who approved it: a teacher for a note, EduEase for an automatic alert. */
  by: string;
  kind: "note" | "alert";
}

/** A move between schools, signed by the school the student leaves and, once they arrive, by the school they join. */
export interface Transfer {
  id: string;
  personId: string;
  name: string;
  from: SchoolId;
  to: string;
  toId?: SchoolId;
  toDistrict: string;
  classLabel: string;
  leftAt: number;
  joinedAt?: number;
  /** Ed25519 signatures over each history line. */
  out: { id: string; signature: string };
  in?: { id: string; signature: string };
}
