"use client";

import { useEffect } from "react";
import { loadRecordings } from "@/lib/audio/speak";

/**
 * Registers the offline service worker (public/sw.js, generated at build time by
 * scripts/build-sw.ts). Only in production builds; same-origin only. Also loads the list
 * of Cubi's recorded lines early.
 */
export function ServiceWorker() {
  useEffect(() => {
    void loadRecordings();
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Offline support is a bonus: the game works online without it.
    });
  }, []);
  return null;
}
