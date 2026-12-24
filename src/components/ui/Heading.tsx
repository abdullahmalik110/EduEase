"use client";

import type { ReactNode } from "react";
import { useT } from "@/lib/language";

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  const t = useT();
  return (
    <>
      <h1 className="text-[32px] leading-tight font-extrabold sm:text-4xl">{t(title)}</h1>
      {children && <p className="mt-1 max-w-2xl text-lg text-soft">{typeof children === "string" ? t(children) : children}</p>}
    </>
  );
}
