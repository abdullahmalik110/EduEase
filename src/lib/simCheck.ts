/**
 * A stand-in for the SIM ownership check. In Pakistan every SIM is registered on an adult's CNIC and checked with NADRA's
 * fingerprints, so a student's alert number should belong to the guardian on record. EduEase has no link to NADRA or the
 * PTA, so this demo looks the number up in a small invented list instead. Nothing here leaves the browser.
 */

const digits = (s: string) => s.replace(/\D/g, "");

/** Invented registrations: which CNIC each demo number is on. */
const REGISTRY: Record<string, string> = {
  "03011234542": "3520212345678", // Sadia Tariq, the number on the school roll
  "03215550142": "3520212345678", // Sadia Tariq, a second number
  "03331234518": "3520198765432", // Imran Siddiqui
  "03001112233": "3520455566677", // somebody else
};

/** Numbers the demo can show in a hint, so both outcomes can be tried. */
export const DEMO_NUMBERS = { owned: "0321 5550142", other: "0300 1112233" };

export type OwnerCheck = { ok: true } | { ok: false; why: "cnic" | "other" | "unknown" };

/** Is this number registered on this CNIC, and is that CNIC the guardian's on the school record? */
export function checkOwner(number: string, cnic: string, guardianCnic: string): OwnerCheck {
  if (digits(cnic) !== digits(guardianCnic)) return { ok: false, why: "cnic" };
  const on = REGISTRY[digits(number)];
  if (!on) return { ok: false, why: "unknown" };
  return on === digits(guardianCnic) ? { ok: true } : { ok: false, why: "other" };
}

/** A six-digit code from the browser's secure random source. */
export function newCode() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000;
  return String(n).padStart(6, "0");
}

export const formatCnic = (s: string) => {
  const d = digits(s).slice(0, 13);
  return d.length > 12 ? `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}` : d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};
