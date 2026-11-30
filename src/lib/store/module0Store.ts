"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Module0State {
  /** Completed station ids ("s1"…"s8", "final"). */
  completed: string[];
  /** Island stages already shown with their terraforming animation. */
  animatedStages: number[];
  completeStation: (stationId: string) => void;
  markAnimated: (stages: number[]) => void;
  reset: () => void;
}

/**
 * Module 0 progress, kept only on this device (localStorage).
 * Phase 3 will fold this into the versioned SaveData with profiles.
 */
export const useModule0Store = create<Module0State>()(
  persist(
    (set) => ({
      completed: [],
      animatedStages: [],
      completeStation: (stationId) =>
        set((s) =>
          s.completed.includes(stationId) ? s : { completed: [...s.completed, stationId] },
        ),
      markAnimated: (stages) =>
        set((s) => ({ animatedStages: [...new Set([...s.animatedStages, ...stages])] })),
      reset: () => set({ completed: [], animatedStages: [] }),
    }),
    { name: "cubocodigo:module0", version: 1, skipHydration: true },
  ),
);
