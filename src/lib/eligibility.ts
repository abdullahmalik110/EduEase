import type { L10n, RuleCheck, RuleField, RuleOp, RuleValue } from "@/db/schema";

/** What is known about a student. null means we do not know, which is never treated as a "no". */
export type Facts = Record<RuleField, number | string | boolean | null>;
export type Rule = { field: RuleField; op: RuleOp; value: RuleValue; label: L10n };
export type Verdict = "eligible" | "not_eligible" | "missing";

function passes(op: RuleOp, actual: number | string | boolean, wanted: RuleValue): boolean {
  switch (op) {
    case "gte":
      return Number(actual) >= Number(wanted);
    case "lte":
      return Number(actual) <= Number(wanted);
    case "eq":
      return actual === wanted;
    case "in":
      return Array.isArray(wanted) && wanted.includes(actual as number | string);
  }
}

/** Plain rules, no AI. Every rule is reported, so the student sees all reasons and not only the first. */
export function checkRules(rules: Rule[], facts: Facts): { verdict: Verdict; checks: RuleCheck[] } {
  const checks = rules.map(({ field, op, value, label }): RuleCheck => {
    const actual = facts[field];
    return { field, label, actual, outcome: actual === null ? "missing" : passes(op, actual, value) ? "met" : "not_met" };
  });
  const verdict = checks.some((c) => c.outcome === "not_met") ? "not_eligible" : checks.some((c) => c.outcome === "missing") ? "missing" : "eligible";
  return { verdict, checks };
}
