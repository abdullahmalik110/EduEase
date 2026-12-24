import type { Metadata, Viewport } from "next";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { direction, type Locale } from "@/lib/l10n";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduEase",
  description: "Follows a student from early school to a first job. Demo with invented data.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#07402f" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = (await getLocale()) as Locale;
  return (
    <html lang={locale} dir={direction(locale)}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
