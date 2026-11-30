"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LevelRecord {
  stars: 0 | 1 | 2 | 3;
  bestBlocks: number;
  completedAt: string;
}

interface LevelState {
  /** Best result per level id. */
  best: Record<string, LevelRecord>;
  recordResult: (levelId: string, stars: 1 | 2 | 3, blocks: number) => void;
  reset: () => void;
}

/**
 * Level results kept on this device (localStorage). Only improvements are stored.
 * Phase 3 will fold this into the versioned SaveData with profiles.
 */
export const useLevelStore = create<LevelState>()(
  persist(
    (set) => ({
      best: {},
      recordResult: (levelId, stars, blocks) =>
        set((s) => {
          const prev = s.best[levelId];
          const better =
            !prev || stars > prev.stars || (stars === prev.stars && blocks < prev.bestBlocks);
          if (!better) return s;
          return {
            best: {
              ...s.best,
              [levelId]: { stars, bestBlocks: blocks, completedAt: new Date().toISOString() },
            },
          };
        }),
      reset: () => set({ best: {} }),
    }),
    { name: "cubocodigo:levels", version: 1, skipHydration: true },
  ),
);
