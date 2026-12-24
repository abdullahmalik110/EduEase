"use client";

import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { ReviewSummary } from "../school/ReviewSummary";
import { Stagger } from "../ui/Glass";

export function FeedbackView() {
  const { state } = useApp();
  return (
    <>
      <h1 className="text-[32px] leading-tight font-extrabold sm:text-4xl">Student reviews</h1>
      <p className="mt-1 max-w-2xl text-lg text-soft">You see the totals and the comments, never who wrote them. Schools can't edit or remove a review.</p>
      <Stagger className="mt-6 max-w-3xl"><ReviewSummary school={schoolOf(state)} /></Stagger>
    </>
  );
}
