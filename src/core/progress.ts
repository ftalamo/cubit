/**
 * Progression rules (pure): which worlds are unlocked and how far along a world is.
 * Content-agnostic: callers pass each world's level ids and the player's results.
 */

export interface ProgressRecord {
  stars: 0 | 1 | 2 | 3;
  bestBlocks: number;
  completedAt: string;
}

export type ProgressMap = Readonly<Record<string, ProgressRecord | undefined>>;

export interface WorldLevels {
  id: string;
  /** Level ids in play order. */
  levels: readonly { id: string; isChallenge?: boolean }[];
}

/** Module 0 counts as done when its finale is done or a parent chose to skip it. */
export function isModule0Done(module0Completed: readonly string[], skipModule0: boolean): boolean {
  return skipModule0 || module0Completed.includes("final");
}

/** A world is complete when every non-challenge level has at least one star. */
export function isWorldComplete(world: WorldLevels, progress: ProgressMap): boolean {
  const required = world.levels.filter((l) => !l.isChallenge);
  return required.length > 0 && required.every((l) => (progress[l.id]?.stars ?? 0) > 0);
}

export interface WorldProgress {
  done: number;
  total: number;
  stars: number;
  maxStars: number;
}

export function worldProgress(world: WorldLevels, progress: ProgressMap): WorldProgress {
  let done = 0;
  let stars = 0;
  for (const level of world.levels) {
    const record = progress[level.id];
    if (record && record.stars > 0) {
      done += 1;
      stars += record.stars;
    }
  }
  return { done, total: world.levels.length, stars, maxStars: world.levels.length * 3 };
}

/**
 * Sequential unlock: the first world opens after Module 0 (or when it's skipped);
 * each following world opens when the previous one is complete.
 * Worlds the player already has results in stay open (progress is never taken away).
 */
export function unlockedWorlds(
  worlds: readonly WorldLevels[],
  progress: ProgressMap,
  module0Done: boolean,
): Set<string> {
  const open = new Set<string>();
  let previousComplete = module0Done;
  for (const world of worlds) {
    const touched = world.levels.some((l) => progress[l.id] !== undefined);
    if (previousComplete || touched) open.add(world.id);
    previousComplete = open.has(world.id) && isWorldComplete(world, progress);
  }
  return open;
}

/** Keeps only better results: more stars, or the same stars with fewer blocks. */
export function mergeRecord(
  previous: ProgressRecord | undefined,
  next: ProgressRecord,
): ProgressRecord {
  if (!previous) return next;
  if (next.stars > previous.stars) return next;
  if (next.stars === previous.stars && next.bestBlocks < previous.bestBlocks) return next;
  return previous;
}
