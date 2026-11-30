"use client";

import { useMemo } from "react";
import { worlds } from "@/content/worlds";
import { isModule0Done, unlockedWorlds } from "@/core/progress";
import { useActiveProfile, useModule0Completed, useProgress } from "./saveStore";

/** Which worlds the active child can enter (sequential unlock after Module 0). */
export function useWorldAccess(): { module0Done: boolean; unlocked: Set<string> } {
  const progress = useProgress();
  const completed = useModule0Completed();
  const { skipModule0 } = useActiveProfile();
  return useMemo(() => {
    const module0Done = isModule0Done(completed, skipModule0);
    return { module0Done, unlocked: unlockedWorlds(worlds, progress, module0Done) };
  }, [progress, completed, skipModule0]);
}
