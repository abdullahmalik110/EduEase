import { Siren } from "lucide-react";
import { URGENCY } from "@/lib/complaints";
import type { Urgency } from "@/lib/types";
import { Pill, type PillTone } from "../ui/Pill";

const TONE: Record<Urgency, PillTone> = { emergency: "rose", high: "amber", medium: "sky", low: "plain" };

export function UrgencyPill({ urgency }: { urgency: Urgency }) {
  return <Pill tone={TONE[urgency]}>{urgency === "emergency" && <Siren size={14} aria-hidden />}{URGENCY[urgency].label}</Pill>;
}
