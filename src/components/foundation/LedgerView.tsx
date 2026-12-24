"use client";

import { Stagger } from "../ui/Glass";
import { Heading } from "../ui/Heading";
import { FundingLedger } from "./FundingLedger";

export function LedgerView() {
  return (
    <>
      <Heading title="Where the money went">Every gift from every foundation, open for anyone to check.</Heading>
      <Stagger className="mt-6 max-w-3xl"><FundingLedger /></Stagger>
    </>
  );
}
