"use client";

import { Landmark } from "lucide-react";
import { accountById } from "@/data/schools";
import { districtNotices, markNoticeRead } from "@/lib/districtNotices";
import { formatAgo } from "@/lib/format";
import { schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { Glass } from "../ui/Glass";
import { LiquidButton } from "../ui/LiquidButton";

/** Notices from the district office. Marking one read tells the office. */
export function DistrictInbox() {
  const { state } = useApp();
  const school = schoolOf(state);
  const now = useNow();
  const me = state.account ? accountById(state.account).name : school.head;
  const all = districtNotices.use();
  if (all.length === 0) return null;
  return (
    <Glass className="mt-5">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Landmark size={19} className="text-leaf" aria-hidden /> From the district office</h2>
      <ul className="mt-2">
        {all.slice(0, 4).map((n) => {
          const read = n.readBy[school.id];
          return (
            <li key={n.id} className="border-b border-[#dbe5f0]/80 py-3 last:border-0">
              <p className="font-bold" dir="auto">{!read && <span className="mr-2 inline-block size-2.5 rounded-full bg-[#d4525f]" aria-label="Not read" />}{n.title}</p>
              <p className="text-sm text-soft">{n.by} · {formatAgo(n.at, now)}</p>
              <p className="mt-1 text-[15px]" dir="auto">{n.body}</p>
              {read ? <p className="mt-1 text-sm text-soft">Read by {read.name}</p> : <LiquidButton size="sm" className="mt-2" onClick={() => markNoticeRead(n.id, school.id, me)}>Mark as read</LiquidButton>}
            </li>
          );
        })}
      </ul>
    </Glass>
  );
}
