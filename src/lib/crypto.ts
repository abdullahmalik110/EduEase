import { ed25519 } from "@noble/curves/ed25519.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js";
import type { FundingBlock, FundingClaim, RecordClaim, SignedRecord } from "./types";

/**
 * Real Ed25519 signatures and SHA-256 hashes, so the checks in the app are not staged.
 * The key is a public demo key. In a live service each issuer signs on its own server
 * and only the public key reaches the browser.
 */
const DEMO_SECRET = sha256(utf8ToBytes("EduEase demo issuer key, not for production"));
export const ISSUER_PUBLIC_KEY = bytesToHex(ed25519.getPublicKey(DEMO_SECRET));

/** Fixed field order, so the same claim always gives the same bytes. */
const claimBytes = (r: RecordClaim) =>
  utf8ToBytes(JSON.stringify([r.id, r.subject, r.kind, r.title, r.issuer, r.result, r.percent ?? null, r.issuedAt]));

export const signRecord = (claim: RecordClaim): SignedRecord => ({
  ...claim,
  signature: bytesToHex(ed25519.sign(claimBytes(claim), DEMO_SECRET)),
});

export function verifyRecord(record: SignedRecord) {
  try {
    return ed25519.verify(hexToBytes(record.signature), claimBytes(record), hexToBytes(ISSUER_PUBLIC_KEY));
  } catch {
    return false;
  }
}

export const GENESIS = "0".repeat(64);

export const hashBlock = (b: FundingClaim) =>
  bytesToHex(
    sha256(utf8ToBytes(JSON.stringify([b.index, b.at, b.foundation, b.cohortId, b.students, b.tuition, b.stipend, b.prev]))),
  );

export function appendBlock(chain: FundingBlock[], entry: Omit<FundingClaim, "index" | "prev">): FundingBlock[] {
  const claim: FundingClaim = { ...entry, index: chain.length, prev: chain.at(-1)?.hash ?? GENESIS };
  return [...chain, { ...claim, hash: hashBlock(claim) }];
}

/** Returns the index of the first bad block, or -1 when the whole chain holds. */
export const firstBrokenBlock = (chain: FundingBlock[]) =>
  chain.findIndex((b, i) => b.index !== i || b.prev !== (chain[i - 1]?.hash ?? GENESIS) || b.hash !== hashBlock(b));

export const shortCode = (seed: string) => bytesToHex(sha256(utf8ToBytes(seed))).slice(0, 4).toUpperCase();

/** One line of a student's school history, signed by the school that wrote it. */
export interface HistoryClaim {
  id: string;
  subject: string;
  kind: "year" | "transfer-out" | "transfer-in" | "gap";
  session: string;
  classLabel: string;
  school: string;
  district: string;
  result: string;
}
const historyBytes = (h: HistoryClaim) => utf8ToBytes(JSON.stringify(["history", h.id, h.subject, h.kind, h.session, h.classLabel, h.school, h.district, h.result]));
export const signHistory = <T extends HistoryClaim>(h: T): T & { signature: string } => ({ ...h, signature: bytesToHex(ed25519.sign(historyBytes(h), DEMO_SECRET)) });
export function verifyHistory(h: HistoryClaim & { signature: string }) {
  try {
    return ed25519.verify(hexToBytes(h.signature), historyBytes(h), hexToBytes(ISSUER_PUBLIC_KEY));
  } catch {
    return false;
  }
}
