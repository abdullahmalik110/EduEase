import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { isLocale } from "@/lib/l10n";

export default getRequestConfig(async () => {
  const saved = (await cookies()).get("locale")?.value;
  const locale = isLocale(saved) ? saved : "en";
  return {
    locale,
    timeZone: "Asia/Karachi",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
