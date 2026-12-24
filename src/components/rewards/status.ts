import type { OrderStatus } from "@/lib/types";
import type { PillTone } from "../ui/Pill";

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: PillTone }> = {
  ready: { label: "Ready to collect", tone: "leaf" },
  review: { label: "With an officer", tone: "sky" },
  approved: { label: "Approved, collect at school", tone: "leaf" },
  declined: { label: "Not approved, points returned", tone: "rose" },
  given: { label: "Received", tone: "plain" },
};
