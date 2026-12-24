import type { L10n } from "@/db/schema";

export const LOCALES = ["en", "ur"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", ur: "اردو" };
const RTL: readonly Locale[] = ["ur"];

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale);
export const direction = (locale: Locale) => (RTL.includes(locale) ? "rtl" : "ltr");
export const pick = (text: L10n, locale: string) => text[locale] ?? text.en;

/** Western digits in both languages, as Pakistani school marksheets use. */
const tag = (locale: string) => (locale === "ur" ? "ur-PK-u-nu-latn" : "en-PK");
export const formatDate = (date: Date | string, locale: string) =>
  new Intl.DateTimeFormat(tag(locale), { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" }).format(
    typeof date === "string" ? new Date(date) : date,
  );
export const formatDateTime = (date: Date, locale: string) =>
  new Intl.DateTimeFormat(tag(locale), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(date);
export const formatMoney = (amount: number, currency: string) =>
  `${currency === "PKR" ? "Rs" : currency} ${amount.toLocaleString("en-PK")}`;
