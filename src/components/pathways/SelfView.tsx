"use client";

import { useEffect, useRef } from "react";

export function SelfView({ stream, className = "" }: { stream?: MediaStream; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    el.srcObject = stream ?? null;
    if (stream) void el.play().catch(() => undefined);
  }, [stream]);
  return <video ref={video} muted playsInline aria-label="Your camera, seen only by you" className={`-scale-x-100 bg-[#d5e1ee] object-cover ${className}`} />;
}
