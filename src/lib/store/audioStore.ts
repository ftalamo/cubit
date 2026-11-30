"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AudioState {
  muted: boolean;
  toggleMuted: () => void;
}

/** Global mute (persisted on the device). */
export const useAudioStore = create<AudioState>()(
  persist(
    (set) => ({
      muted: false,
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    { name: "cubocodigo:audio", version: 1, skipHydration: true },
  ),
);
