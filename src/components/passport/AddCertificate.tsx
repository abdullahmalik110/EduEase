"use client";

import { FilePlus2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useApp } from "@/lib/store";
import { LiquidButton } from "../ui/LiquidButton";
import { Pill } from "../ui/Pill";
import { Sheet } from "../ui/Sheet";

/** A student can only ask. The certificate joins the CV after the school has seen the original. */
export function AddCertificate() {
  const { state, student, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const mine = state.claims.filter((c) => c.personId === student.id && c.status !== "verified");
  const ready = !!title.trim() && !!issuer.trim();
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    dispatch({ type: "claim-add", title: title.trim(), issuer: issuer.trim(), now: Date.now() });
    setTitle("");
    setIssuer("");
    setOpen(false);
  }
  return (
    <>
      {mine.length > 0 && <ul className="mb-4 grid gap-2">{mine.map((c) => <li key={c.id} className="glass-inset flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-[15px]"><span className="font-semibold">{c.title}</span>{c.status === "waiting" ? <Pill tone="amber">With your school</Pill> : <span className="text-sm font-semibold text-rose-ink">Not verified: {c.reason}</span>}</li>)}</ul>}
      <LiquidButton tone="clear" className="mt-3 w-full" onClick={() => setOpen(true)}><FilePlus2 size={18} aria-hidden /> Add a certificate</LiquidButton>
      <Sheet open={open} onClose={() => setOpen(false)} title="Add a certificate">
        <form onSubmit={submit} className="grid gap-5">
          <p className="text-soft">Show the original paper at your school office. Your school checks it and signs it onto your CV.</p>
          <div><label htmlFor="cert-title" className="mb-2 block font-bold">What is it?</label><input id="cert-title" className="field" maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example, Inter-school football, winner" /></div>
          <div><label htmlFor="cert-issuer" className="mb-2 block font-bold">Who gave it?</label><input id="cert-issuer" className="field" maxLength={60} value={issuer} onChange={(e) => setIssuer(e.target.value)} placeholder="For example, Lahore Sports Board" /></div>
          <LiquidButton type="submit" size="lg" disabled={!ready}>Send to my school</LiquidButton>
        </form>
      </Sheet>
    </>
  );
}
