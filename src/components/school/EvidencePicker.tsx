"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, X } from "lucide-react";
import { useEffect, useId, useState, type ChangeEvent } from "react";
import { MAX_FILES, MAX_VIDEO_MB, prepare, type Draft } from "@/lib/evidence";
import { SETTLE } from "../ui/motion";

interface Props { drafts: Draft[]; onChange: (update: (now: Draft[]) => Draft[]) => void }

export function EvidencePicker({ drafts, onChange }: Props) {
  const id = useId();
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const room = MAX_FILES - drafts.length;

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    // Lets the same file be chosen again after it was removed.
    e.target.value = "";
    if (files.length === 0) return;
    setBusy(true);
    const results = await Promise.all(files.slice(0, room).map(prepare));
    onChange((now) => [...now, ...results.filter((r) => typeof r !== "string")].slice(0, MAX_FILES));
    setProblems([...results.filter((r) => typeof r === "string"), ...(files.length > room ? [`Only ${MAX_FILES} files fit in one complaint.`] : [])]);
    setBusy(false);
  }

  return (
    <div>
      <p className="mb-2 font-bold">Photos or videos <span className="font-medium text-soft">(optional)</span></p>
      <ul className="flex flex-wrap gap-3">
        <AnimatePresence initial={false}>
          {drafts.map((d, i) => (
            <motion.li key={d.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={SETTLE} className="relative">
              <DraftPreview draft={d} />
              {d.kind === "photo" && <span className="mt-1 block w-24 text-center text-xs font-semibold text-soft">{d.facesHidden === undefined ? "Faces not checked" : d.facesHidden === 0 ? "No faces seen" : `${d.facesHidden} ${d.facesHidden === 1 ? "face" : "faces"} blurred`}</span>}
              <button type="button" aria-label={`Remove ${d.kind} ${i + 1}`} onClick={() => onChange((now) => now.filter((x) => x.id !== d.id))} className="liquid-clear absolute -top-2.5 -right-2.5 grid size-11 place-items-center rounded-full"><X size={17} aria-hidden /></button>
            </motion.li>
          ))}
        </AnimatePresence>
        {room > 0 && (
          <li>
            <label htmlFor={id} className="glass-inset grid size-24 cursor-pointer place-items-center content-center gap-1 rounded-3xl text-center text-sm font-bold text-leaf has-focus-visible:outline-3 has-focus-visible:outline-leaf/60">
              <ImagePlus size={24} aria-hidden />{busy ? "Adding" : "Add"}
              <input id={id} type="file" accept="image/*,video/*" multiple disabled={busy} onChange={pick} aria-label="Add photos or videos" className="sr-only" />
            </label>
          </li>
        )}
      </ul>
      {problems.map((p) => <p key={p} role="alert" className="mt-2 text-[15px] font-semibold text-rose-ink">{p}</p>)}
      <p className="mt-2 text-sm text-soft">Up to {MAX_FILES} files, and {MAX_VIDEO_MB} MB for a video. Show the problem, not faces. Faces in photos are blurred on your phone before anything is saved, and the location is removed. A video is kept as it is, so it can still show faces and the place.</p>
    </div>
  );
}

function DraftPreview({ draft }: { draft: Draft }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const next = URL.createObjectURL(draft.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [draft.blob]);
  const look = "size-24 rounded-3xl bg-[#dfe8f3] object-cover";
  if (!url) return <span className={`block ${look}`} />;
  return draft.kind === "photo" ? <img src={url} alt="Your photo" className={look} /> : <video src={url} muted playsInline preload="metadata" aria-label="Your video" className={look} />;
}
