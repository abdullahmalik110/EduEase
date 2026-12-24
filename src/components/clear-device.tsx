"use client";

import { useEffect } from "react";

/** Phones are often shared, so signing out removes quiz answers kept on the device. */
export function ClearDevice() {
  useEffect(() => {
    for (const key of Object.keys(localStorage)) if (key.startsWith("quiz:")) localStorage.removeItem(key);
  }, []);
  return null;
}
