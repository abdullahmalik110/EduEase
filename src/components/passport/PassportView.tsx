"use client";

import { useState } from "react";
import { useApp } from "@/lib/store";
import { Stagger } from "../ui/Glass";
import { AccessCard } from "./AccessCard";
import { CvCard } from "./CvCard";
import { CvSheet } from "./CvSheet";
import { HistoryCard } from "./HistoryCard";
import { LedgerCard } from "./LedgerCard";
import { MeritCard } from "./MeritCard";
import { PassportCard } from "./PassportCard";
import { StrengthsCard } from "./StrengthsCard";
import { SupportStatus } from "./SupportStatus";

export function PassportView() {
  const [cvOpen, setCvOpen] = useState(false);
  const { myCases, state, student } = useApp();
  return (
    <Stagger className="grid gap-5 lg:grid-cols-12">
      <PassportCard className="lg:col-span-7" />
      <MeritCard className="lg:col-span-5" />
      {myCases.length > 0 && <SupportStatus className="lg:col-span-12" />}
      {state.access.some((a) => a.personId === student.id) && <AccessCard className="lg:col-span-12" />}
      <StrengthsCard className="lg:col-span-12" />
      <HistoryCard className="lg:col-span-12" />
      <CvCard className="lg:col-span-5" onOpen={() => setCvOpen(true)} />
      <LedgerCard className="lg:col-span-7" />
      <CvSheet open={cvOpen} onClose={() => setCvOpen(false)} />
    </Stagger>
  );
}
