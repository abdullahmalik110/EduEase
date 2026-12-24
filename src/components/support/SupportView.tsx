"use client";

import { Heading } from "../ui/Heading";
import { RequestForm } from "./RequestForm";

export function SupportView() {
  return (
    <>
      <Heading title="Ask for help, privately">For a child who has lost a parent, is working, or may have to leave school.</Heading>
      <div data-mood="caring" className="mt-6"><RequestForm /></div>
    </>
  );
}
