"use client";

import { Play } from "lucide-react";
import { useEffect, useState } from "react";
import { loadEvidence } from "@/lib/evidence";
import type { Evidence } from "@/lib/types";
import { Sheet } from "../ui/Sheet";

/** Photos and videos sent with a complaint. Tap one to see it in full. */
export function EvidenceList({ items }: { items: Evidence[] }) {
  const [open, setOpen] = useState<Evidence>();
  if (items.length === 0) return null;
  return (
    <>
      <ul className="mt-3 flex flex-wrap gap-2.5">{items.map((e, i) => <li key={e.id}><Thumb item={e} label={`Open ${e.kind} ${i + 1}`} onOpen={() => setOpen(e)} /></li>)}</ul>
      <Sheet open={!!open} onClose={() => setOpen(undefined)} title={open?.kind === "video" ? "Video from the student" : "Photo from the student"}>{open && <Full item={open} />}</Sheet>
    </>
  );
}

/** The file's address in this tab, "missing" when this browser doesn't have it, or nothing while it loads. */
function useFile(id: string) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let made: string | undefined;
    let gone = false;
    loadEvidence(id).then((blob) => {
      if (gone) return;
      made = blob && URL.createObjectURL(blob);
      setUrl(made ?? "missing");
    }).catch(() => { if (!gone) setUrl("missing"); });
    return () => { gone = true; if (made) URL.revokeObjectURL(made); };
  }, [id]);
  return url;
}

function Thumb({ item, label, onOpen }: { item: Evidence; label: string; onOpen: () => void }) {
  const url = useFile(item.id);
  if (url === "missing") return <span className="glass-inset grid size-20 place-items-center rounded-2xl p-2 text-center text-xs text-soft">Not on this device</span>;
  return (
    <button type="button" aria-label={label} onClick={onOpen} className="relative block size-20 overflow-hidden rounded-2xl bg-[#dfe8f3]">
      {url && (item.kind === "photo" ? <img src={url} alt="" className="size-full object-cover" /> : <video src={url} muted playsInline preload="metadata" className="size-full object-cover" />)}
      {item.kind === "video" && <span className="absolute inset-0 grid place-items-center bg-ink/25 text-white"><Play size={26} fill="currentColor" aria-hidden /></span>}
    </button>
  );
}

function Full({ item }: { item: Evidence }) {
  const url = useFile(item.id);
  if (!url) return <p className="text-soft">Opening</p>;
  if (url === "missing") return <p className="text-soft">This file is not on this device.</p>;
  const look = "mx-auto max-h-[70dvh] w-auto max-w-full rounded-3xl";
  return item.kind === "photo" ? <img src={url} alt="Sent with the complaint" className={look} /> : <video src={url} controls playsInline className={look} />;
}
