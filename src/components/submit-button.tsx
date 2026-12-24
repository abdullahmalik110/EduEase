"use client";

import { useFormStatus } from "react-dom";

/** For actions that take a few seconds: shows that something is happening and stops double taps. */
export function SubmitButton({ children, pending }: { children: string; pending: string }) {
  const status = useFormStatus();
  return <button className="btn" disabled={status.pending}>{status.pending ? pending : children}</button>;
}
