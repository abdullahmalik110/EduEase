"use client";

import { motion } from "framer-motion";
import { BadgeCheck, FileCheck2 } from "lucide-react";
import { useMemo } from "react";
import { verifyRecord } from "@/lib/crypto";
import { useT } from "@/lib/language";
import { useApp } from "@/lib/store";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";
import { SETTLE } from "../ui/motion";
import { AddCertificate } from "./AddCertificate";

export function CvCard({ className = "", onOpen }: { className?: string; onOpen: () => void }) {
  const t = useT();
  const { signed } = useApp();
  const valid = useMemo(() => signed.filter(verifyRecord).length, [signed]);
  const top = signed.slice(0, 3);
  return (
    <Glass className={`flex flex-col ${className}`}>
      <h2 className="text-xl font-bold">{t("Verified CV")}</h2>
      <p className="mt-1 text-soft">{t("Signed by the school, board or issuer. It fills every application for you.")}</p>
      <motion.div aria-hidden className="relative mx-auto my-6 h-52 w-full max-w-80" initial="rest" whileHover="open" animate="rest">
        {top.map((r, i) => (
          <motion.div key={r.id} transition={{ ...SETTLE, delay: i * 0.03 }}
            variants={{ rest: { y: i * 46, rotate: (i - 1) * 2.5, scale: 0.92 + i * 0.04 }, open: { y: i * 58 - 8, rotate: 0, scale: 0.94 + i * 0.03 } }}
            className="absolute inset-x-0 top-0 rounded-3xl border border-white bg-white p-4 shadow-[0_10px_24px_-10px_rgb(24_52_88/0.28)]">
            <div className="flex items-center gap-3"><BadgeCheck className="shrink-0 text-leaf" size={22} /><div className="min-w-0"><p className="truncate text-[15px] font-bold">{r.title}</p><p className="truncate text-sm text-soft">{r.result}{r.kind === "exam" ? `, ${r.percent}%` : ""}</p></div></div>
            <p className="mt-3 truncate font-mono text-xs text-soft">{r.signature}</p>
          </motion.div>
        ))}
      </motion.div>
      <p className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-leaf-deep"><FileCheck2 size={18} aria-hidden /> {valid} of {signed.length} signatures valid</p>
      <LiquidButton onClick={onOpen} className="mt-auto w-full">{t("Preview the CV")}</LiquidButton>
      <AddCertificate />
    </Glass>
  );
}
