"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({ href, exact, children }: { href: string; exact: boolean; children: ReactNode }) {
  const path = usePathname();
  const here = exact ? path === href : path === href || path.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      // Pages load on tap, not in advance: data costs money on a prepaid phone.
      prefetch={false}
      aria-current={here ? "page" : undefined}
      className={`flex min-h-14 items-center justify-center border-t-4 px-1 text-center text-sm font-semibold no-underline ${
        here ? "border-brand text-brand" : "border-transparent text-soft"
      }`}
    >
      {children}
    </Link>
  );
}
