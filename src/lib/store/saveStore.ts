"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { ProgressRecord } from "@/core/progress";
import type { Chip } from "@/lib/game/chips";
import { emptyCreativeWorld, type CreativeWorld } from "@/lib/game/creative";
import * as save from "@/lib/save/saveData";
import type { AvatarId, Profile, ProfileData, SaveData, Settings } from "@/lib/save/saveData";

interface SaveActions {
  recordResult: (id: string, stars: 1 | 2 | 3, blocks: number) => void;
  completeStation: (stationId: string) => void;
  markAnimated: (stages: number[]) => void;
  setCreativeWorld: (world: CreativeWorld) => void;
  setCreativeChips: (chips: Chip[]) => void;
  resetCreative: () => void;
  addProfile: (name: string, avatar: AvatarId) => void;
  updateProfile: (id: string, patch: Partial<Omit<Profile, "id">>) => void;
  removeProfile: (id: string) => void;
  selectProfile: (id: string) => void;
  resetProfile: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  toggleMuted: () => void;
  tickSession: (now: number) => void;
  unlockSession: (now: number) => void;
  importSave: (data: SaveData) => void;
}

export type SaveState = SaveData & SaveActions;

const dataOf = (s: SaveState): SaveData => ({
  version: s.version,
  profiles: s.profiles,
  activeProfileId: s.activeProfileId,
  data: s.data,
  settings: s.settings,
  session: s.session,
});

/**
 * localStorage wrapper: the first time the new save key is missing, progress from the
 * pre-profile stores is migrated into "Jugador 1"; the old keys are removed on first write.
 */
const storage: StateStorage = {
  getItem: (name) => {
    const current = localStorage.getItem(name);
    if (current !== null) return current;
    const legacy = save.migrateLegacy((key) => localStorage.getItem(key));
    if (!legacy) return null;
    const value = JSON.stringify({ state: legacy, version: save.SAVE_VERSION });
    storage.setItem(name, value);
    return value;
  },
  setItem: (name, value) => {
    localStorage.setItem(name, value);
    for (const key of Object.values(save.LEGACY_KEYS)) localStorage.removeItem(key);
  },
  removeItem: (name) => localStorage.removeItem(name),
};

/** Everything the game keeps on this device: profiles, progress, settings, session. */
export const useSaveStore = create<SaveState>()(
  persist(
    (set, get) => {
      const apply = (update: (s: SaveData) => SaveData) => set(update(dataOf(get())));
      return {
        ...save.defaultSave(),
        recordResult: (id, stars, blocks) =>
          apply((s) => save.recordResult(s, id, stars, blocks, new Date().toISOString())),
        completeStation: (stationId) =>
          apply((s) =>
            save.recordResult(s, save.m0RecordId(stationId), 3, 0, new Date().toISOString()),
          ),
        markAnimated: (stages) => apply((s) => save.markAnimated(s, stages)),
        setCreativeWorld: (world) => apply((s) => save.setCreative(s, { world })),
        setCreativeChips: (chips) => apply((s) => save.setCreative(s, { chips })),
        resetCreative: () =>
          apply((s) => save.setCreative(s, { world: emptyCreativeWorld(), chips: [] })),
        addProfile: (name, avatar) => apply((s) => save.addProfile(s, name, avatar)),
        updateProfile: (id, patch) => apply((s) => save.updateProfile(s, id, patch)),
        removeProfile: (id) => apply((s) => save.removeProfile(s, id)),
        selectProfile: (id) => apply((s) => save.selectProfile(s, id)),
        resetProfile: (id) => apply((s) => save.resetProfileProgress(s, id)),
        setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
        toggleMuted: () => set((s) => ({ settings: { ...s.settings, muted: !s.settings.muted } })),
        tickSession: (now) =>
          set((s) => ({ session: save.tickSession(s.session, now, s.settings.sessionMinutes) })),
        unlockSession: (now) => set({ session: save.unlockSession(now) }),
        importSave: (data) => set({ ...data, session: get().session }),
      };
    },
    {
      name: save.SAVE_KEY,
      version: save.SAVE_VERSION,
      skipHydration: true,
      storage: createJSONStorage(() => storage),
      partialize: dataOf,
      merge: (persisted, current) => ({ ...current, ...(save.parseSave(persisted) ?? {}) }),
    },
  ),
);

const EMPTY_DATA: ProfileData = save.emptyProfileData();

/** The active child's data (progress, island animation state, creative world). */
export function useActiveData(): ProfileData {
  return useSaveStore((s) => s.data[s.activeProfileId] ?? EMPTY_DATA);
}

export function useProgress(): Record<string, ProgressRecord> {
  return useActiveData().progress;
}

export function useActiveProfile(): Profile {
  return useSaveStore((s) => s.profiles.find((p) => p.id === s.activeProfileId) ?? s.profiles[0]);
}

/** Module 0 station ids completed by the active child. */
export function useModule0Completed(): string[] {
  const progress = useProgress();
  return useMemo(() => save.module0Completed({ ...EMPTY_DATA, progress }), [progress]);
}

export function useSettings(): Settings {
  return useSaveStore((s) => s.settings);
}

/** Latest creative world, read outside React (pointer painting). */
export function currentCreativeWorld(): CreativeWorld {
  const s = useSaveStore.getState();
  return (s.data[s.activeProfileId] ?? EMPTY_DATA).creative.world;
}
