"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { emptyCreativeWorld, type CreativeWorld } from "@/lib/game/creative";
import type { Chip } from "@/lib/game/chips";

interface CreativeState {
  world: CreativeWorld;
  chips: Chip[];
  setWorld: (world: CreativeWorld) => void;
  setChips: (chips: Chip[]) => void;
  reset: () => void;
}

/** The current creative-mode world and program, autosaved on this device. */
export const useCreativeStore = create<CreativeState>()(
  persist(
    (set) => ({
      world: emptyCreativeWorld(),
      chips: [],
      setWorld: (world) => set({ world }),
      setChips: (chips) => set({ chips }),
      reset: () => set({ world: emptyCreativeWorld(), chips: [] }),
    }),
    { name: "cubocodigo:creative", version: 1, skipHydration: true },
  ),
);
