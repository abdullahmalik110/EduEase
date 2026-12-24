"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, FileBadge, ShieldCheck } from "lucide-react";
import { formatAgo } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { personName } from "@/lib/summary";
import type { ProofClaim } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { DeclineBox } from "../government/DeclineBox";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { QuizChecks } from "./QuizChecks";

/** Everything the school has to confirm before it counts. */
export function VerifyView() {
  const { state } = useApp();
  const school = schoolOf(state);
  const claims = state.claims.filter((c) => school.roster.some((p) => p.id === c.personId));
  const waiting = claims.filter((c) => c.status === "waiting");
  const verified = claims.filter((c) => c.status === "verified").length;
  return (
    <>
      <Heading title="Verify">Nothing here counts for a student until you confirm it.</Heading>
      <section className="mt-7">
        <h2 className="flex items-center gap-2.5 text-2xl font-extrabold"><FileBadge size={24} className="text-leaf" aria-hidden /> Certificates</h2>
        <p className="mt-1 max-w-2xl text-soft">Check the original paper first. A verified certificate is signed onto the student&apos;s CV and earns {state.pointRules.certificate} points.</p>
        {waiting.length === 0 && <p className="glass mt-4 max-w-2xl rounded-[28px] p-6 text-soft">No certificates are waiting{verified > 0 ? `. ${verified} verified so far` : ""}.</p>}
        <ul className="mt-4 grid items-start gap-5 xl:grid-cols-2"><AnimatePresence mode="popLayout" initial={false}>{waiting.map((c) => <Claim key={c.id} claim={c} />)}</AnimatePresence></ul>
      </section>
      <section className="mt-10">
        <h2 className="flex items-center gap-2.5 text-2xl font-extrabold"><ShieldCheck size={24} className="text-leaf" aria-hidden /> Supervised quizzes</h2>
        <QuizChecks />
      </section>
    </>
  );
}

function Claim({ claim: c }: { claim: ProofClaim }) {
  const { dispatch } = useApp();
  const now = useNow();
  return (
    <motion.li layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60, scale: 0.94, transition: { duration: 0.2 } }} transition={SETTLE} className="glass rounded-[28px] p-5">
      <h3 className="text-lg font-extrabold">{c.title}</h3>
      <p className="text-[15px] text-soft">From {c.issuer}</p>
      <p className="mt-2 text-[15px]"><strong>{personName(c.personId)}</strong> <span className="text-soft">sent this {formatAgo(c.at, now).toLowerCase()}</span></p>
      <div className="mt-4 flex flex-wrap gap-3">
        <LiquidButton className="flex-auto whitespace-nowrap" aria-label={`Verify ${c.title}`} onClick={() => dispatch({ type: "claim-verify", id: c.id, now: Date.now() })}><Check size={18} strokeWidth={3} aria-hidden /> Verify and sign</LiquidButton>
        <DeclineBox label={c.title} reasons={["Please bring the original paper", "The name does not match", "The issuer could not confirm it"]} onDecline={(reason) => dispatch({ type: "claim-refuse", id: c.id, reason })} />
      </div>
    </motion.li>
  );
}
