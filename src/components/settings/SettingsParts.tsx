"use client";

import { resetLocalStores } from "@/lib/localStore";
import { Languages, LogOut, RotateCcw, UsersRound } from "lucide-react";
import { accountById } from "@/data/schools";
import { setLang, useLang, useT } from "@/lib/language";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { AccountList } from "../auth/AccountList";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";

/** English or Urdu. One choice for every role opened on this device. */
export function LanguageChoice() {
  const lang = useLang();
  const t = useT();
  return (
    <div className="glass-inset flex flex-wrap items-center gap-4 rounded-3xl p-4">
      <Languages size={20} className="shrink-0 text-leaf" aria-hidden />
      <div className="min-w-0 flex-1"><p id="set-lang" className="text-[15px] font-bold">{t("Language")}</p><p className="text-sm text-soft">{t("English, or Urdu from right to left. Kept on this device for every role.")}</p></div>
      <div role="radiogroup" aria-labelledby="set-lang" className="flex shrink-0 rounded-full bg-[#dfe7f1] p-1">
        {([["en", "English"], ["ur", "اردو"]] as const).map(([code, name]) => (
          <button key={code} type="button" role="radio" aria-checked={lang === code} lang={code} onClick={() => setLang(code)}
            className={`min-h-9 rounded-full px-3.5 text-sm font-bold ${lang === code ? "liquid-leaf text-white" : "text-soft"}`}>{name}</button>
        ))}
      </div>
    </div>
  );
}

/** Who is signed in, and the ways out: log out, switch account, or start the demo again. */
export function AccountCard() {
  const { state, dispatch } = useApp();
  const t = useT();
  if (!state.account) return null;
  const account = accountById(state.account);
  const place = account.org ?? (account.schoolId ? schoolOf(state).name : undefined);
  return (
    <Glass>
      <h2 className="text-xl font-bold">{t("Your account")}</h2>
      <div className="mt-3 flex items-center gap-4 rounded-3xl bg-mint/70 p-4">
        <span aria-hidden className="liquid-clear grid size-14 shrink-0 place-items-center rounded-full text-lg font-bold">{account.name.split(" ").map((p) => p[0]).join("")}</span>
        <div className="min-w-0"><p className="text-lg font-bold">{account.name}</p><p className="text-soft">{t(account.role)}{place ? ` · ${place}` : ""}</p></div>
      </div>
      <LiquidButton size="lg" className="mt-4 w-full" onClick={() => dispatch({ type: "sign-out" })}><LogOut size={18} aria-hidden /> {t("Log out")}</LiquidButton>
      <h3 className="mt-6 flex items-center gap-2 font-bold"><UsersRound size={18} aria-hidden /> {t("Switch account")}</h3>
      <div className="mt-3"><AccountList current={state.account} onPick={(id) => dispatch({ type: "sign-in", id })} /></div>
      <LiquidButton tone="clear" className="mt-5 w-full" onClick={() => { resetLocalStores(); dispatch({ type: "reset", now: Date.now() }); }}><RotateCcw size={18} aria-hidden /> {t("Reset the demo data")}</LiquidButton>
      <p className="mt-2 text-center text-sm text-soft">{t("Resets the shared demo data in this browser.")}</p>
    </Glass>
  );
}
