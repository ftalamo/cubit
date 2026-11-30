"use client";

import { create } from "zustand";

/** How long the parents area stays open after passing the gate. */
export const PARENT_UNLOCK_MS = 15 * 60 * 1000;

interface ParentSessionState {
  unlockedAt: number;
  unlock: () => void;
  lock: () => void;
}

/**
 * In-memory only (never persisted): reloading the page or coming back later
 * always asks the gate question again.
 */
export const useParentSession = create<ParentSessionState>()((set) => ({
  unlockedAt: 0,
  unlock: () => set({ unlockedAt: Date.now() }),
  lock: () => set({ unlockedAt: 0 }),
}));

export function isParentUnlocked(unlockedAt: number, now = Date.now()): boolean {
  return unlockedAt > 0 && now - unlockedAt < PARENT_UNLOCK_MS;
}
