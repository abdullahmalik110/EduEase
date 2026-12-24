import type { ReactNode } from "react";

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <>
      <h1 className="text-[32px] leading-tight font-extrabold sm:text-4xl">{title}</h1>
      {children && <p className="mt-1 max-w-2xl text-lg text-soft">{children}</p>}
    </>
  );
}
