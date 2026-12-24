"use client";

import { WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "@/lib/language";

/** Registers offline support once, and says plainly when the phone has no connection. */
export function Offline() {
  const t = useT();
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  if (!offline) return null;
  return (
    <div role="status" className="mx-auto mt-3 flex max-w-6xl items-start gap-2.5 rounded-3xl bg-amber-tint px-4 py-3 text-[15px] text-amber-ink">
      <WifiOff size={18} className="mt-0.5 shrink-0" aria-hidden />
      <span>{t("You're offline. Everything you do is saved on this device. Ask AI uses its fixed rules until you're back online.")}</span>
    </div>
  );
}
