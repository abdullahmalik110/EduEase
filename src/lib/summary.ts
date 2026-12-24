import { MIN_REVIEWS, SCHOOLS } from "@/data/schools";
import type { Complaint, SchoolId, SchoolReview, SupportCase } from "./types";

/** Small questions that more than one dashboard asks. */

export const isPending = (c: SupportCase) => c.status === "review" || c.status === "visit";
/** A request that still counts: the student can ask again after a withdrawal or a refusal. */
export const isLive = (c: SupportCase) => c.status !== "withdrawn" && c.status !== "declined";
export const isOpen = (c: Complaint) => c.status === "sent" || c.status === "working";

export const personName = (id: string) => Object.values(SCHOOLS).flatMap((s) => s.roster).find((p) => p.id === id)?.name ?? "";

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

/** Average out of 5, or nothing until enough students have answered. */
export function schoolRating(reviews: SchoolReview[], schoolId: SchoolId) {
  const scores = reviews.filter((r) => r.schoolId === schoolId).map((r) => mean(Object.values(r.ratings)));
  return scores.length < MIN_REVIEWS ? undefined : mean(scores).toFixed(1);
}
