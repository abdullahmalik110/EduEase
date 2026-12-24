import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
  type AnySQLiteColumn,
} from "drizzle-orm/sqlite-core";

/** Text in every supported language. English is the fallback. */
export type L10n = { en: string } & Record<string, string>;

export const REVIEW_STATUS = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUS)[number];

const id = () => integer("id").primaryKey({ autoIncrement: true });
const l10n = (name: string) => text(name, { mode: "json" }).$type<L10n>();
const when = (name: string) => integer(name, { mode: "timestamp_ms" });
const createdAt = () => when("created_at").notNull().default(sql`(unixepoch() * 1000)`);
const reviewStatus = () => text("status", { enum: REVIEW_STATUS }).notNull().default("pending");

// Places --------------------------------------------------------------------

/** Country, province, district as one tree, so a new country is only new rows. */
export const regions = sqliteTable("regions", {
  id: id(),
  parentId: integer("parent_id").references((): AnySQLiteColumn => regions.id),
  kind: text("kind", { enum: ["country", "province", "district"] }).notNull(),
  code: text("code").notNull().unique(),
  name: l10n("name").notNull(),
});

export const schools = sqliteTable("schools", {
  id: id(),
  regionId: integer("region_id").notNull().references(() => regions.id),
  name: text("name").notNull(),
  registrationNo: text("registration_no").notNull().unique(),
  status: reviewStatus(),
});

// People --------------------------------------------------------------------

export const ROLES = ["student", "teacher", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const users = sqliteTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ROLES }).notNull(),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

export const sessions = sqliteTable("sessions", {
  /** SHA-256 of the cookie value, so a leaked database gives no logins. */
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  expiresAt: when("expires_at").notNull(),
});

export const teachers = sqliteTable("teachers", {
  id: id(),
  userId: integer("user_id").notNull().unique().references(() => users.id),
  schoolId: integer("school_id").notNull().references(() => schools.id),
  status: reviewStatus(),
});

export const students = sqliteTable("students", {
  id: id(),
  userId: integer("user_id").notNull().unique().references(() => users.id),
  schoolId: integer("school_id").notNull().references(() => schools.id),
  classLevel: integer("class_level").notNull(),
  gender: text("gender", { enum: ["girl", "boy"] }),
  /** Monthly, in the country's currency. Given by the guardian, never the child. */
  familyIncome: integer("family_income"),
});

export const guardians = sqliteTable("guardians", {
  id: id(),
  studentId: integer("student_id").notNull().references(() => students.id),
  name: text("name").notNull(),
  relation: text("relation", { enum: ["mother", "father", "guardian"] }).notNull(),
  phone: text("phone").notNull(),
});

/** One row per request. The newest decided row is the consent in force. */
export const consents = sqliteTable(
  "consents",
  {
    id: id(),
    studentId: integer("student_id").notNull().references(() => students.id),
    guardianId: integer("guardian_id").notNull().references(() => guardians.id),
    status: text("status", { enum: ["requested", "granted", "refused"] }).notNull().default("requested"),
    tokenHash: text("token_hash").unique(),
    expiresAt: when("expires_at").notNull(),
    decidedAt: when("decided_at"),
    createdAt: createdAt(),
  },
  (t) => [index("consents_student").on(t.studentId)],
);

// Results -------------------------------------------------------------------

export const subjects = sqliteTable("subjects", {
  id: id(),
  code: text("code").notNull().unique(),
  name: l10n("name").notNull(),
});

export const results = sqliteTable(
  "results",
  {
    id: id(),
    studentId: integer("student_id").notNull().references(() => students.id),
    subjectId: integer("subject_id").notNull().references(() => subjects.id),
    classLevel: integer("class_level").notNull(),
    year: integer("year").notNull(),
    term: integer("term").notNull(),
    marks: real("marks").notNull(),
    total: real("total").notNull(),
    status: reviewStatus(),
    uploadedBy: integer("uploaded_by").notNull().references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [index("results_student").on(t.studentId)],
);

export const certificates = sqliteTable("certificates", {
  id: id(),
  studentId: integer("student_id").notNull().references(() => students.id),
  title: text("title").notNull(),
  issuer: text("issuer").notNull(),
  issuedOn: text("issued_on").notNull(),
  status: reviewStatus(),
  uploadedBy: integer("uploaded_by").notNull().references(() => users.id),
});

// Quizzes -------------------------------------------------------------------

export const topics = sqliteTable("topics", {
  id: id(),
  code: text("code").notNull().unique(),
  subjectId: integer("subject_id").notNull().references(() => subjects.id),
  name: l10n("name").notNull(),
  /** What to do at home to get better at this topic. */
  practice: l10n("practice").notNull(),
});

export const quizzes = sqliteTable(
  "quizzes",
  {
    id: id(),
    classLevel: integer("class_level").notNull(),
    subjectId: integer("subject_id").notNull().references(() => subjects.id),
  },
  (t) => [uniqueIndex("quizzes_class_subject").on(t.classLevel, t.subjectId)],
);

export const questions = sqliteTable("questions", {
  id: id(),
  quizId: integer("quiz_id").notNull().references(() => quizzes.id),
  topicId: integer("topic_id").notNull().references(() => topics.id),
  prompt: l10n("prompt").notNull(),
  options: text("options", { mode: "json" }).$type<L10n[]>().notNull(),
  correctIndex: integer("correct_index").notNull(),
  explanation: l10n("explanation").notNull(),
});

export const attempts = sqliteTable("attempts", {
  id: id(),
  /** Made on the phone, so a resend after a dropped connection is not counted twice. */
  clientId: text("client_id").notNull().unique(),
  studentId: integer("student_id").notNull().references(() => students.id),
  quizId: integer("quiz_id").notNull().references(() => quizzes.id),
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  createdAt: createdAt(),
});

export const answers = sqliteTable(
  "answers",
  {
    attemptId: integer("attempt_id").notNull().references(() => attempts.id),
    questionId: integer("question_id").notNull().references(() => questions.id),
    chosenIndex: integer("chosen_index").notNull(),
    correct: integer("correct", { mode: "boolean" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.attemptId, t.questionId] })],
);

// Careers -------------------------------------------------------------------

export const PATH_STAGES = ["class8", "class9", "class10", "class11", "after12", "job"] as const;
export type PathStage = (typeof PATH_STAGES)[number];

export const pathNodes = sqliteTable("path_nodes", {
  id: id(),
  code: text("code").notNull().unique(),
  stage: text("stage", { enum: PATH_STAGES }).notNull(),
  name: l10n("name").notNull(),
  summary: l10n("summary").notNull(),
  duration: l10n("duration"),
  needs: l10n("needs"),
});

export const pathLinks = sqliteTable(
  "path_links",
  {
    fromId: integer("from_id").notNull().references(() => pathNodes.id),
    toId: integer("to_id").notNull().references(() => pathNodes.id),
    note: l10n("note"),
  },
  (t) => [primaryKey({ columns: [t.fromId, t.toId] })],
);

// Funding -------------------------------------------------------------------

export const schemes = sqliteTable("schemes", {
  id: id(),
  code: text("code").notNull().unique(),
  kind: text("kind", { enum: ["scholarship", "loan"] }).notNull(),
  name: l10n("name").notNull(),
  summary: l10n("summary").notNull(),
  terms: l10n("terms").notNull(),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("PKR"),
  deadline: text("deadline").notNull(),
});

export const RULE_FIELDS = ["average", "classLevel", "familyIncome", "gender", "province", "schoolVerified"] as const;
export type RuleField = (typeof RULE_FIELDS)[number];
export const RULE_OPS = ["gte", "lte", "eq", "in"] as const;
export type RuleOp = (typeof RULE_OPS)[number];
export type RuleValue = number | string | boolean | (number | string)[];

export const eligibilityRules = sqliteTable("eligibility_rules", {
  id: id(),
  schemeId: integer("scheme_id").notNull().references(() => schemes.id),
  field: text("field", { enum: RULE_FIELDS }).notNull(),
  op: text("op", { enum: RULE_OPS }).notNull(),
  value: text("value", { mode: "json" }).$type<RuleValue>().notNull(),
  label: l10n("label").notNull(),
});

/** One rule as checked for one student, with the value that decided it. */
export type RuleCheck = { field: RuleField; label: L10n; outcome: "met" | "not_met" | "missing"; actual: RuleValue | null };

export const applications = sqliteTable(
  "applications",
  {
    id: id(),
    schemeId: integer("scheme_id").notNull().references(() => schemes.id),
    studentId: integer("student_id").notNull().references(() => students.id),
    statement: text("statement").notNull(),
    /** The rule check as it stood when the student applied. */
    snapshot: text("snapshot", { mode: "json" }).$type<RuleCheck[]>().notNull(),
    status: reviewStatus(),
    decidedBy: integer("decided_by").references(() => users.id),
    decisionReason: text("decision_reason"),
    decidedAt: when("decided_at"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("applications_once").on(t.schemeId, t.studentId)],
);

// Trust ---------------------------------------------------------------------

export const VERIFY_KINDS = ["school", "teacher", "result", "certificate"] as const;
export type VerifyKind = (typeof VERIFY_KINDS)[number];

export const verificationRequests = sqliteTable(
  "verification_requests",
  {
    id: id(),
    kind: text("kind", { enum: VERIFY_KINDS }).notNull(),
    targetId: integer("target_id").notNull(),
    requestedBy: integer("requested_by").notNull().references(() => users.id),
    status: reviewStatus(),
    decidedBy: integer("decided_by").references(() => users.id),
    reason: text("reason"),
    decidedAt: when("decided_at"),
    createdAt: createdAt(),
  },
  (t) => [index("verification_status").on(t.status)],
);

/** Append-only: triggers in the migration block every update and delete. */
export const auditLog = sqliteTable("audit_log", {
  id: id(),
  at: when("at").notNull().default(sql`(unixepoch() * 1000)`),
  actorId: integer("actor_id").references(() => users.id),
  /** Kept as text so the entry stays readable whatever happens to the account. */
  actor: text("actor").notNull(),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: integer("entity_id"),
  reason: text("reason"),
});

// Help ----------------------------------------------------------------------

export const helpMessages = sqliteTable("help_messages", {
  id: id(),
  userId: integer("user_id").notNull().references(() => users.id),
  author: text("author", { enum: ["user", "ai", "mock"] }).notNull(),
  body: text("body").notNull(),
  createdAt: createdAt(),
});

export const helpRequests = sqliteTable("help_requests", {
  id: id(),
  userId: integer("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  status: text("status", { enum: ["open", "answered"] }).notNull().default("open"),
  reply: text("reply"),
  answeredBy: integer("answered_by").references(() => users.id),
  answeredAt: when("answered_at"),
  createdAt: createdAt(),
});
