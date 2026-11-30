"use client";

import { useEffect } from "react";

/**
 * Registers the offline service worker (public/sw.js, generated at build time by
 * scripts/build-sw.ts). Only in production builds; same-origin only.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Offline support is a bonus: the game works online without it.
    });
  }, []);
  return null;
}
