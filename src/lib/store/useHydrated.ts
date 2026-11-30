"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAudioStore } from "./audioStore";
import { useLevelStore } from "./levelStore";
import { useModule0Store } from "./module0Store";

const stores = [useAudioStore, useModule0Store, useLevelStore];

function subscribe(onChange: () => void) {
  const unsubs = stores.map((store) => store.persist.onFinishHydration(onChange));
  return () => unsubs.forEach((u) => u());
}

const getSnapshot = () => stores.every((store) => store.persist.hasHydrated());
const getServerSnapshot = () => false;

/**
 * Loads persisted stores after mount (avoids SSR/client mismatches) and tells
 * components when the saved progress is available.
 */
export function useHydrated(): boolean {
  useEffect(() => {
    for (const store of stores) {
      if (!store.persist.hasHydrated()) void store.persist.rehydrate();
    }
  }, []);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
