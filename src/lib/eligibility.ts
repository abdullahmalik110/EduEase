import { PROGRAMMES, REASONS } from "@/data/mockData";
import { ageAt, formatPkr } from "./format";
import { LEVELS, levelsOf, STRENGTHS } from "./strengths";
import type { HardshipReason, Mark, MatchResult, PointEntry, Programme, Rule, RuleField, RuleResult, StrengthArea, Student } from "./types";

export interface Facts {
  classLevel: number;
  score: number;
  science: number;
  /** Level of each strength, from 0 to 3. Points are for rewards only and never decide eligibility. */
  strengths: Record<StrengthArea, number>;
  attendance: number;
  age: number;
  income: number;
  need: HardshipReason[];
}

/** Points ever earned. Spending never lowers a student's eligibility, and points that come back are not earned twice. */
export const earnedPoints = (ledger: PointEntry[]) => ledger.reduce((sum, e) => sum + (e.kind === "refund" ? 0 : Math.max(0, e.points)), 0);
export const pointBalance = (ledger: PointEntry[]) => ledger.reduce((sum, e) => sum + e.points, 0);

export function latestScore(student: Student) {
  const exams = student.records.filter((r) => r.kind === "exam" && r.percent !== undefined);
  return exams.sort((a, b) => b.issuedAt - a.issuedAt)[0]?.percent ?? 0;
}

export const factsFor = (student: Student, now: number, need: HardshipReason[] = [], marks: Mark[] = []): Facts => ({
  classLevel: student.classLevel,
  score: latestScore(student),
  science: student.sciencePercent,
  strengths: levelsOf(student, marks),
  attendance: student.attendance,
  age: ageAt(student.dateOfBirth, now),
  income: student.incomeMonthly,
  need,
});

const FIELDS: Record<Exclude<RuleField, "strength">, { label: string; show: (n: number) => string }> = {
  classLevel: { label: "Class", show: String },
  score: { label: "Latest result", show: (n) => `${n}%` },
  science: { label: "Science marks", show: (n) => `${n}%` },
  attendance: { label: "Attendance", show: (n) => `${n}%` },
  age: { label: "Age", show: String },
  income: { label: "Family income", show: (n) => `${formatPkr(n)} a month` },
  need: { label: "Support need", show: String },
};

export function checkRule(rule: Rule, facts: Facts): RuleResult {
  if (rule.field === "strength") {
    const { area, level } = rule.value as { area: StrengthArea; level: number };
    const have = facts.strengths[area] ?? 0;
    return { field: rule.field, label: STRENGTHS[area].label, pass: have >= level, needed: `${LEVELS[level] ?? ""} or more`, actual: LEVELS[have] ?? "" };
  }
  const { label, show } = FIELDS[rule.field];
  if (rule.field === "need") {
    const accepted = rule.value as HardshipReason[];
    const pass = facts.need.some((n) => accepted.includes(n));
    return {
      field: rule.field, label, pass,
      needed: accepted.map((r) => REASONS[r].label.toLowerCase()).join(", or "),
      actual: pass ? "Shared privately" : "Not shared",
    };
  }
  const actual = facts[rule.field];
  const base = { field: rule.field, label, actual: show(actual) };
  if (rule.op === "between") {
    const [low, high] = rule.value as [number, number];
    return { ...base, needed: `${show(low)} to ${high}`, pass: actual >= low && actual <= high };
  }
  const limit = rule.value as number;
  return rule.op === "min"
    ? { ...base, needed: `${show(limit)} or more`, pass: actual >= limit }
    : { ...base, needed: `${show(limit)} or less`, pass: actual <= limit };
}

export function matchProgramme(programme: Programme, facts: Facts): MatchResult {
  const results = programme.rules.map((r) => checkRule(r, facts));
  const failed = results.filter((r) => !r.pass).length;
  return { programme, results, failed, eligible: failed === 0 };
}

/** Eligible first, then the nearest misses, then by priority. The same facts always give the same order. */
export const matchAll = (facts: Facts): MatchResult[] =>
  PROGRAMMES.map((p) => matchProgramme(p, facts)).sort(
    (a, b) => a.failed - b.failed || b.programme.priority - a.programme.priority,
  );
