"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Fingerprint, MessageSquareText, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDate } from "@/lib/format";
import { useT } from "@/lib/language";
import { checkOwner, DEMO_NUMBERS, formatCnic, newCode } from "@/lib/simCheck";
import { useApp } from "@/lib/store";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";

const CODE_LIFE = 5 * 60_000;
const RESEND_AFTER = 60_000;
const TRIES = 3;

type Step = { at: "number" } | { at: "code"; code: string; sentAt: number; tries: number } | { at: "owner" };

/**
 * A new alert number is saved only after two checks: a code sent to it, so the student holds the phone,
 * and the guardian's CNIC, so the number is the guardian's own. Both are simulated in this demo.
 */
export function PhoneCheck() {
  const { state, student, dispatch } = useApp();
  const t = useT();
  const prefs = state.prefs[student.id];
  const g = student.guardian;
  const [step, setStep] = useState<Step>({ at: "number" });
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [cnic, setCnic] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (step.at !== "code") return; const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, [step.at]);

  const clean = phone.replace(/[\s-]/g, "");
  const phoneOk = /^03\d{9}$/.test(clean);
  const send = () => { setStep({ at: "code", code: newCode(), sentAt: Date.now(), tries: TRIES }); setCode(""); setError(""); setNow(Date.now()); };
  const reset = () => { setStep({ at: "number" }); setCode(""); setCnic(""); setError(""); };

  function verify() {
    if (step.at !== "code") return;
    if (Date.now() - step.sentAt > CODE_LIFE) return setError(t("This code has expired. Send a new one."));
    if (code !== step.code) {
      const left = step.tries - 1;
      if (left <= 0) { reset(); return setError(t("Three wrong codes. Start again with your number.")); }
      setStep({ ...step, tries: left });
      return setError(t("That code is not right. {n} tries left.", { n: left }));
    }
    setStep({ at: "owner" }); setError("");
  }
  function confirmOwner() {
    const result = checkOwner(clean, cnic, g.cnic);
    if (!result.ok) {
      return setError({
        cnic: t("This CNIC is not {name}'s on your school record.", { name: g.name }),
        other: t("This number is registered to someone else, not {name}. It can't be used for alerts.", { name: g.name }),
        unknown: t("We could not find this number on {name}'s CNIC. It can't be used for alerts.", { name: g.name }),
      }[result.why]);
    }
    dispatch({ type: "prefs", patch: { phone: clean, phoneOwner: `${g.name} (${g.relation})`, phoneCheckedAt: Date.now() } });
    setPhone(""); reset();
  }

  const left = step.at === "code" ? Math.max(0, CODE_LIFE - (now - step.sentAt)) : 0;
  const canResend = step.at === "code" && now - step.sentAt > RESEND_AFTER;
  return (
    <>
      <h3 className="mt-6 flex items-center gap-2 font-bold"><Phone size={18} className="text-leaf" aria-hidden /> {t("Phone for alerts")}</h3>
      {prefs.phone ? (
        <div className="mt-2 rounded-3xl bg-mint/70 p-4">
          <p className="flex items-center gap-2 font-bold"><BadgeCheck size={18} className="text-leaf" aria-hidden /> <span dir="ltr">{prefs.phone}</span></p>
          {prefs.phoneOwner && <p className="mt-1 text-sm">{t("Code confirmed. Registered to {owner}.", { owner: prefs.phoneOwner })}{prefs.phoneCheckedAt ? ` ${t("Checked on {date}.", { date: formatDate(prefs.phoneCheckedAt) })}` : ""}</p>}
          <button type="button" className="mt-2 text-sm font-semibold text-leaf" onClick={() => dispatch({ type: "prefs", patch: { phone: "" } })}>{t("Remove this number")}</button>
        </div>
      ) : <p className="text-sm text-soft">{t("Not given. Alerts go to your guardian's number on the school roll.")}</p>}

      <ol className="mt-3 flex gap-2 text-xs font-bold" aria-label={t("Steps")}>
        {[t("Number"), t("Code"), t("Guardian's CNIC")].map((label, i) => {
          const at = ["number", "code", "owner"].indexOf(step.at);
          return <li key={label} className={`flex-1 rounded-full px-3 py-1.5 text-center ${i <= at ? "liquid-leaf text-white" : "bg-[#dfe7f1] text-soft"}`}>{i + 1}. {label}</li>;
        })}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div key={step.at} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={SETTLE} className="mt-3">
          {step.at === "number" && (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (phoneOk) send(); }}>
              <label htmlFor="set-phone" className="sr-only">{t("Mobile number")}</label>
              <input id="set-phone" className="field flex-1" inputMode="tel" placeholder="03XX XXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />
              <LiquidButton type="submit" disabled={!phoneOk}>{t("Send code")}</LiquidButton>
            </form>
          )}
          {step.at === "code" && (
            <form onSubmit={(e) => { e.preventDefault(); verify(); }}>
              <p className="flex items-start gap-2 rounded-2xl bg-sky-tint/70 p-3 text-sm"><MessageSquareText size={16} className="mt-0.5 shrink-0" aria-hidden />
                <span>{t("Simulated text to {number}:", { number: clean })} <strong className="font-mono" dir="ltr">EduEase code {step.code}</strong>. {t("A real app sends this by SMS.")}</span></p>
              <div className="mt-3 flex gap-2">
                <label htmlFor="set-code" className="sr-only">{t("Six-digit code")}</label>
                <input id="set-code" className="field flex-1 text-center font-mono tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} dir="ltr" />
                <LiquidButton type="submit" disabled={code.length !== 6}>{t("Verify")}</LiquidButton>
              </div>
              <p className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-soft">
                <span>{left > 0 ? t("Code works for {m}:{s}", { m: Math.floor(left / 60_000), s: String(Math.floor((left % 60_000) / 1000)).padStart(2, "0") }) : t("Code expired")}</span>
                <span className="flex gap-3"><button type="button" disabled={!canResend} onClick={send} className="font-semibold text-leaf disabled:text-soft">{t("Send again")}</button><button type="button" onClick={reset} className="font-semibold text-leaf">{t("Change number")}</button></span>
              </p>
            </form>
          )}
          {step.at === "owner" && (
            <form onSubmit={(e) => { e.preventDefault(); confirmOwner(); }}>
              <p className="text-[15px]">{t("Every SIM in Pakistan is registered on an adult's CNIC. Enter {name}'s CNIC to confirm this number is theirs.", { name: `${g.name} (${t(g.relation)})` })}</p>
              <div className="mt-3 flex gap-2">
                <label htmlFor="set-cnic" className="sr-only">{t("Guardian's CNIC")}</label>
                <input id="set-cnic" className="field flex-1 font-mono" inputMode="numeric" placeholder="35202-1234567-8" value={cnic} onChange={(e) => setCnic(formatCnic(e.target.value))} dir="ltr" />
                <LiquidButton type="submit" disabled={cnic.replace(/\D/g, "").length !== 13}><Fingerprint size={16} aria-hidden /> {t("Check")}</LiquidButton>
              </div>
              <p className="mt-2 text-sm text-soft">{t("Simulated: EduEase has no link to NADRA. In this demo {name}'s CNIC is {cnic}; try {owned} as their number, or {other} as someone else's.", { name: g.name, cnic: formatCnic(g.cnic), owned: DEMO_NUMBERS.owned, other: DEMO_NUMBERS.other })}</p>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-rose-ink">{error}</p>}
    </>
  );
}
