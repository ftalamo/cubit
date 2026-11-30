"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useSaveStore } from "./saveStore";

const subscribe = (onChange: () => void) => useSaveStore.persist.onFinishHydration(onChange);
const getSnapshot = () => useSaveStore.persist.hasHydrated();
const getServerSnapshot = () => false;

/**
 * Loads the saved data after mount (avoids SSR/client mismatches) and tells
 * components when the saved progress is available.
 */
export function useHydrated(): boolean {
  useEffect(() => {
    if (!useSaveStore.persist.hasHydrated()) void useSaveStore.persist.rehydrate();
  }, []);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
