"use client";

import { LangToggle } from "../shell/LangToggle";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, LogIn } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { DEMO_PASSWORD, findLogin, usernameOf } from "@/data/logins";
import { accountById, ACCOUNTS } from "@/data/schools";
import { demoFromAddress, startHref } from "@/lib/links";
import { useApp } from "@/lib/store";
import { Guilloche } from "../passport/Guilloche";
import { Logo } from "../shell/Logo";
import { Stagger } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { rise } from "../ui/motion";
import { PORTALS } from "./portals";

/** Each app has its own sign-in, and a login for one app does not open another. */
export function SignIn() {
  const { portal, dispatch } = useApp();
  const { title, note, who } = PORTALS[portal];
  const [username, setUsername] = useState(() => demoFromAddress() ?? "");
  const [password, setPassword] = useState(() => (demoFromAddress() ? DEMO_PASSWORD : ""));
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  // The filled-in name is used once, so logging out later starts with an empty form.
  useEffect(() => { if (demoFromAddress()) window.history.replaceState(null, "", window.location.pathname + window.location.search); }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    const id = findLogin(username, password);
    if (!id) return setError("That username or password is not right.");
    if (accountById(id).portal !== portal) return setError("This login belongs to another app.");
    dispatch({ type: "sign-in", id });
  }
  const type = (set: (v: string) => void) => (e: { target: { value: string } }) => { set(e.target.value); setError(""); };
  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-14">
      <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-30"><LangToggle /></div>
      <Stagger className="relative">
        <Guilloche className="pointer-events-none absolute top-1/2 left-1/2 size-[560px] max-w-full -translate-x-1/2 -translate-y-1/2 opacity-25" />
        <motion.div variants={rise} className="relative"><Logo className="size-16" /></motion.div>
        <motion.h1 variants={rise} className="relative mt-6 text-[40px] leading-[1.05] font-extrabold sm:text-6xl">{title}</motion.h1>
        <motion.p variants={rise} className="relative mt-4 max-w-md text-lg text-soft">{note}</motion.p>
      </Stagger>
      <Stagger className="glass rounded-[32px] p-5 sm:p-7">
        <motion.form variants={rise} onSubmit={submit} className="grid gap-4">
          <h2 className="text-xl font-bold">{who}</h2>
          <div><label htmlFor="username" className="mb-2 block font-bold">Username</label><input id="username" className="field" autoComplete="username" autoCapitalize="none" spellCheck={false} value={username} onChange={type(setUsername)} /></div>
          <div>
            <label htmlFor="password" className="mb-2 block font-bold">Password</label>
            <div className="relative">
              <input id="password" className="field pr-14!" type={shown ? "text" : "password"} autoComplete="current-password" value={password} onChange={type(setPassword)} />
              <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide password" : "Show password"} className="absolute inset-y-0 right-1 grid w-12 place-items-center text-soft hover:text-ink">{shown ? <EyeOff size={19} /> : <Eye size={19} />}</button>
            </div>
          </div>
          {error && <p role="alert" className="rounded-2xl bg-rose-tint px-4 py-3 text-[15px] font-semibold text-rose-ink">{error}</p>}
          <LiquidButton type="submit" size="lg" disabled={!username.trim() || !password}><LogIn size={18} aria-hidden /> Sign in</LiquidButton>
        </motion.form>
        <motion.div variants={rise} className="mt-6">
          <h3 className="font-bold">Demo logins</h3>
          <p className="text-sm text-soft">Tap one to fill the form. Every person is invented.</p>
          <ul className="mt-3 grid gap-2.5">
            {ACCOUNTS.filter((a) => a.portal === portal).map((a) => (
              <li key={a.id}><button type="button" onClick={() => { setUsername(usernameOf(a.name)); setPassword(DEMO_PASSWORD); setError(""); }} className="glass-inset w-full rounded-2xl px-4 py-3 text-left"><span className="block font-bold">{a.name}</span><span className="block text-sm text-soft">{a.role}</span><span className="block font-mono text-[13px] text-leaf-deep">{usernameOf(a.name)} / {DEMO_PASSWORD}</span></button></li>
            ))}
          </ul>
          <a href={startHref} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-leaf"><ArrowLeft size={16} aria-hidden /> Back to the start page</a>
        </motion.div>
      </Stagger>
    </main>
  );
}
