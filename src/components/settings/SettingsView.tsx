"use client";

import { motion } from "framer-motion";
import { Bell, Download, Eye, Languages, Lock, Phone, ShieldCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { formatDate, formatNationalId } from "@/lib/format";
import { downloadFile } from "@/lib/download";
import { historyOf } from "@/lib/history";
import { setLang, useLang, useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { LiquidButton } from "../ui/LiquidButton";
import { LIQUID } from "../ui/motion";

function Switch({ id, on, onChange, label, note, Icon }: { id: string; on: boolean; onChange: () => void; label: string; note: ReactNode; Icon: typeof Bell }) {
  const t = useT();
  return (
    <div className="glass-inset flex items-center gap-4 rounded-3xl p-4">
      <Icon size={20} className="shrink-0 text-leaf" aria-hidden />
      <div className="min-w-0 flex-1"><p id={id} className="text-[15px] font-bold">{t(label)}</p><p className="text-sm text-soft">{note}</p></div>
      <button type="button" role="switch" aria-checked={on} aria-labelledby={id} onClick={onChange}
        className={`flex h-9 w-16 shrink-0 items-center rounded-full p-1 transition-colors ${on ? "liquid-leaf justify-end" : "justify-start bg-[#c6d3e2]"}`}>
        <motion.span layout transition={LIQUID} className="size-7 rounded-full bg-white shadow-md" />
      </button>
    </div>
  );
}

/** What a student may change for themselves. Signed records can't change here, so they are shown, not edited. */
export function SettingsView() {
  const { state, student, dispatch } = useApp();
  const lang = useLang();
  const t = useT();
  const prefs = state.prefs[student.id];
  const recovery = state.recovery[student.id];
  const texts = state.outbox.filter((m) => m.studentId === student.id);
  const [phone, setPhone] = useState("");
  const phoneOk = /^03\d{9}$/.test(phone.replace(/[\s-]/g, ""));
  const fixed: [string, string][] = [
    ["Name", student.name],
    ["B-Form or CNIC", formatNationalId(student.nationalId)],
    ["Date of birth", formatDate(student.dateOfBirth)],
    ["School and class", `${student.school}, ${student.classLabel}`],
    ["Guardian", `${student.guardian.name}, ${student.guardian.phoneMasked}`],
  ];
  function exportMine() {
    const mine = {
      exportedAt: new Date().toISOString(), name: student.name, classLabel: student.classLabel, school: student.school,
      records: student.records, history: historyOf(student.id, state.transfers), texts, points: student.ledger, settings: { ...prefs, guardianRecovery: recovery },
      requests: state.cases.filter((c) => c.studentId === student.id).map((c) => ({ ticket: c.ticket, programme: c.programmeTitle, status: c.status })),
      recordOpenings: state.access.filter((a) => a.personId === student.id),
    };
    downloadFile(`eduease-${student.id}-my-data.json`, JSON.stringify(mine, null, 2), "application/json");
  }
  return (
    <>
      <Heading title="Settings">Only you can change these. Your signed records stay as your school issued them.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <Glass>
          <h2 className="text-xl font-bold">{t("You choose")}</h2>
          <div className="mt-4 grid gap-3">
            <div className="glass-inset flex items-center gap-4 rounded-3xl p-4">
              <Languages size={20} className="shrink-0 text-leaf" aria-hidden />
              <div className="min-w-0 flex-1"><p id="set-lang" className="text-[15px] font-bold">{t("Language")}</p><p className="text-sm text-soft">{t("The student app in English, or in Urdu from right to left. Kept on this device.")}</p></div>
              <div role="radiogroup" aria-labelledby="set-lang" className="flex shrink-0 rounded-full bg-[#dfe7f1] p-1">
                {([["en", "English"], ["ur", "اردو"]] as const).map(([code, name]) => (
                  <button key={code} type="button" role="radio" aria-checked={lang === code} lang={code} onClick={() => setLang(code)}
                    className={`min-h-9 rounded-full px-3.5 text-sm font-bold ${lang === code ? "liquid-leaf text-white" : "text-soft"}`}>{name}</button>
                ))}
              </div>
            </div>
            <Switch id="set-recovery" Icon={ShieldCheck} label="Guardian recovery" on={recovery} onChange={() => dispatch({ type: "recovery" })}
              note={recovery ? `${t("If you lose your phone, your guardian can help get your profile back:")} ${student.guardian.name}, ${student.guardian.phoneMasked}` : t("Off. Lost access means a visit to a facilitation centre.")} />
            <Switch id="set-strengths" Icon={Eye} label="Show my strengths to employers" on={prefs.shareStrengths} onChange={() => dispatch({ type: "prefs", patch: { shareStrengths: !prefs.shareStrengths } })}
              note={prefs.shareStrengths ? t("Employers you apply to see your Strong and Standout areas.") : t("Employers see your verified records only.")} />
            <Switch id="set-popups" Icon={Bell} label="Pop up new matches" on={prefs.popups} onChange={() => dispatch({ type: "prefs", patch: { popups: !prefs.popups } })}
              note={prefs.popups ? t("A scholarship or job you qualify for pops up by itself.") : t("Matches wait in Ask AI and Pathways.")} />
          </div>
          <h3 className="mt-6 flex items-center gap-2 font-bold"><Phone size={18} className="text-leaf" aria-hidden /> {t("Your phone for alerts")}</h3>
          <p className="text-sm text-soft">{prefs.phone ? `${t("Saved:")} ${prefs.phone}` : t("Not given. Alerts go to your guardian.")}</p>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (phoneOk) { dispatch({ type: "prefs", patch: { phone } }); setPhone(""); } }}>
            <label htmlFor="set-phone" className="sr-only">{t("Mobile number")}</label>
            <input id="set-phone" className="field flex-1" inputMode="tel" placeholder="03XX XXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />
            <LiquidButton type="submit" disabled={!phoneOk}>{t("Save")}</LiquidButton>
          </form>
          {prefs.phone && <button type="button" className="mt-2 text-sm font-semibold text-leaf" onClick={() => dispatch({ type: "prefs", patch: { phone: "" } })}>{t("Remove my number")}</button>}
        </Glass>
        <div className="grid gap-5">
          <Glass>
            <h2 className="flex items-center gap-2 text-xl font-bold"><Lock size={19} className="text-leaf" aria-hidden /> {t("Fixed by your school or NADRA")}</h2>
            <p className="text-[15px] text-soft">{t("These are signed, so nobody can change them here. Ask your school if one is wrong.")}</p>
            <dl className="mt-3">{fixed.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-[#dbe5f0]/80 py-2.5 last:border-0"><dt className="text-soft">{t(k)}</dt><dd className="text-right font-semibold" dir="auto">{v}</dd></div>)}</dl>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">{t("Texts sent about you")}</h2>
            <p className="text-[15px] text-soft">{t("Every message EduEase or your school sent to your guardian or to you. Simulated in this demo.")}</p>
            {texts.length === 0 && <p className="mt-2 text-soft">{t("None yet.")}</p>}
            <ul className="mt-1">{texts.slice(0, 6).map((m) => <li key={m.id} className="border-b border-[#dbe5f0]/80 py-2.5 last:border-0"><p className="text-sm font-semibold">{m.kind === "note" ? `${t("Note from")} ${m.by}` : t("Automatic alert")} · <span dir="ltr">{m.to}</span></p><p className="text-sm text-soft" dir="auto">{m.text}</p></li>)}</ul>
          </Glass>
          <Glass>
            <h2 className="text-xl font-bold">{t("Your data")}</h2>
            <p className="text-[15px] text-soft">{t("Download everything EduEase keeps about you, including who opened your record and why.")}</p>
            <LiquidButton tone="clear" className="mt-4 w-full" onClick={exportMine}><Download size={18} aria-hidden /> {t("Download my data")}</LiquidButton>
          </Glass>
        </div>
      </Stagger>
    </>
  );
}
