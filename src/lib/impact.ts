import { issuesOf } from "./complaints";
import { HOUR } from "./format";
import { isOpen } from "./summary";
import type { Complaint, SupportCase } from "./types";

/**
 * The measures that show whether EduEase helps: how fast people get an answer, how often deadlines hold,
 * how many repeat reports were joined and how many forms nobody had to type.
 * Worked out from the demo data each time, so they move as the demo is used.
 */
export interface Impact {
  /** Average hours from a request to a person's decision, or nothing before the first decision. */
  decisionHours?: number;
  decided: number;
  /** Share of decisions made before the deadline, from 0 to 1. */
  decidedOnTime?: number;
  answered: number;
  answeredOnTime?: number;
  /** Open reports that were joined to another report about the same issue. */
  joined: number;
  /** Requests whose form was filled from the Verified CV, so the student typed nothing. */
  formsFilled: number;
}

const DECIDED = new Set<SupportCase["status"]>(["approved", "funded", "declined"]);
const ANSWERED = new Set<Complaint["status"]>(["answered", "closed"]);
const lastAt = (events: { at: number }[]) => events.reduce((latest, e) => Math.max(latest, e.at), 0);
const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : undefined);

export function impactOf(cases: SupportCase[], complaints: Complaint[]): Impact {
  const decided = cases.filter((c) => DECIDED.has(c.status));
  const answered = complaints.filter((c) => ANSWERED.has(c.status));
  const open = complaints.filter(isOpen);
  return {
    decided: decided.length,
    decisionHours: mean(decided.map((c) => Math.max(0, lastAt(c.events) - c.createdAt) / HOUR)),
    decidedOnTime: mean(decided.map((c) => (lastAt(c.events) <= c.dueAt ? 1 : 0))),
    answered: answered.length,
    answeredOnTime: mean(answered.map((c) => (lastAt(c.events) <= c.dueAt ? 1 : 0))),
    joined: open.length - issuesOf(open).length,
    formsFilled: cases.filter((c) => c.events.some((e) => e.actor === "Workflow agent")).length,
  };
}
