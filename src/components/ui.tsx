import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { ReviewStatus } from "@/db/schema";
import { ERROR_CODES } from "@/lib/errors";

export type Search = Promise<Record<string, string | string[] | undefined>>;

const OK_CODES = [
  "resultSent", "certificateSent", "applied", "decided", "helpSent", "answered",
] as const;

/** Shows the outcome of the last form, read from the page address. Unknown codes show nothing. */
export async function Notice({ search }: { search: Search }) {
  const { ok, error } = await search;
  const t = await getTranslations();
  const failed = ERROR_CODES.find((c) => c === error);
  const done = OK_CODES.find((c) => c === ok);
  if (failed)
    return <p role="alert" className="rounded-lg bg-bad-bg p-3 font-medium text-bad">{t(`errors.${failed}`)}</p>;
  if (done)
    return <p role="status" className="rounded-lg bg-good-bg p-3 font-medium text-good">{t(`ok.${done}`)}</p>;
  return null;
}

type Tone = "good" | "warn" | "bad" | "plain";
const TONES: Record<Tone, string> = {
  good: "bg-good-bg text-good",
  warn: "bg-warn-bg text-warn",
  bad: "bg-bad-bg text-bad",
  plain: "bg-tint text-brand-deep",
};
const ICONS: Record<Tone, string> = { good: "✓", warn: "…", bad: "✕", plain: "" };

/** Colour never carries the meaning alone: there is always an icon and a word. */
export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-semibold ${TONES[tone]}`}>
      {ICONS[tone] && <span aria-hidden="true">{ICONS[tone]}</span>}
      {children}
    </span>
  );
}

const STATUS_TONE = { pending: "warn", approved: "good", rejected: "bad" } as const;

export async function StatusBadge({ status }: { status: ReviewStatus }) {
  const t = await getTranslations("status");
  return <Badge tone={STATUS_TONE[status]}>{t(status)}</Badge>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-soft/50 p-4 text-soft">{children}</p>;
}
