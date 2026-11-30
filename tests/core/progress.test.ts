import { describe, expect, it } from "vitest";
import {
  isModule0Done,
  isWorldComplete,
  mergeRecord,
  unlockedWorlds,
  worldProgress,
  type ProgressRecord,
} from "@/core/progress";

const rec = (stars: 0 | 1 | 2 | 3, bestBlocks = 5): ProgressRecord => ({
  stars,
  bestBlocks,
  completedAt: "2026-01-01",
});

const worlds = [
  { id: "w1", levels: [{ id: "a1" }, { id: "a2" }, { id: "a3", isChallenge: true }] },
  { id: "w2", levels: [{ id: "b1" }, { id: "b2" }] },
  { id: "w3", levels: [{ id: "c1" }] },
];

describe("progress rules", () => {
  it("Module 0 is done after the finale or when skipped", () => {
    expect(isModule0Done([], false)).toBe(false);
    expect(isModule0Done(["s1", "s2"], false)).toBe(false);
    expect(isModule0Done(["final"], false)).toBe(true);
    expect(isModule0Done([], true)).toBe(true);
  });

  it("a world is complete when every non-challenge level has a star", () => {
    expect(isWorldComplete(worlds[0], { a1: rec(1) })).toBe(false);
    expect(isWorldComplete(worlds[0], { a1: rec(1), a2: rec(0) })).toBe(false);
    expect(isWorldComplete(worlds[0], { a1: rec(1), a2: rec(3) })).toBe(true);
    expect(isWorldComplete({ id: "x", levels: [{ id: "q", isChallenge: true }] }, {})).toBe(false);
  });

  it("summarises a world's stars", () => {
    expect(worldProgress(worlds[0], { a1: rec(3), a3: rec(2), zz: rec(3) })).toEqual({
      done: 2,
      total: 3,
      stars: 5,
      maxStars: 9,
    });
    expect(worldProgress(worlds[1], { b1: rec(0) }).done).toBe(0);
  });

  it("unlocks worlds one after another", () => {
    expect([...unlockedWorlds(worlds, {}, false)]).toEqual([]);
    expect([...unlockedWorlds(worlds, {}, true)]).toEqual(["w1"]);
    expect([...unlockedWorlds(worlds, { a1: rec(1), a2: rec(1) }, true)]).toEqual(["w1", "w2"]);
    expect([
      ...unlockedWorlds(worlds, { a1: rec(1), a2: rec(1), b1: rec(2), b2: rec(1) }, true),
    ]).toEqual(["w1", "w2", "w3"]);
  });

  it("never takes away a world the child already played", () => {
    expect([...unlockedWorlds(worlds, { b1: rec(1) }, false)]).toEqual(["w2"]);
    // w2 complete but w2 itself only open because it was played: w3 follows.
    expect([...unlockedWorlds(worlds, { b1: rec(1), b2: rec(1) }, false)]).toEqual(["w2", "w3"]);
  });

  it("keeps only better results", () => {
    const base = rec(2, 6);
    expect(mergeRecord(undefined, base)).toBe(base);
    expect(mergeRecord(base, rec(3, 9)).stars).toBe(3);
    expect(mergeRecord(base, rec(2, 4)).bestBlocks).toBe(4);
    expect(mergeRecord(base, rec(2, 8))).toBe(base);
    expect(mergeRecord(base, rec(1, 1))).toBe(base);
  });
});
