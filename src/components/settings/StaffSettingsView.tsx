"use client";

import { useT } from "@/lib/language";
import { Glass, Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { AccountCard, LanguageChoice } from "./SettingsParts";

/** Settings for schools, officers, foundations and employers: language and account in one place. */
export function StaffSettingsView() {
  const t = useT();
  return (
    <>
      <Heading title="Settings">Your language and your account, in one place.</Heading>
      <Stagger className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <Glass>
          <h2 className="text-xl font-bold">{t("Language")}</h2>
          <div className="mt-3"><LanguageChoice /></div>
        </Glass>
        <AccountCard />
      </Stagger>
    </>
  );
}
