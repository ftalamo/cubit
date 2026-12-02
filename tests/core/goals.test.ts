import { describe, expect, it } from "vitest";
import { cmd, program } from "@/core/ast";
import { countBlocks, evaluateGoals, isGoalMet, playLevel, starsFor } from "@/core/goals";
import type { Level } from "@/core/level";
import { world } from "./helpers";

const { move, right, collect, repeat, call } = cmd;

const baseLevel: Level = {
  id: "t-1",
  worldId: "t",
  order: 1,
  concept: "sequence",
  grid: { width: 4, height: 2, tiles: ["GGGG", "GGGG"] },
  cubi: { x: 0, y: 0, dir: "E" },
  items: [{ x: 2, y: 0, type: "apple" }],
  goals: [
    { type: "collect", item: "apple", count: 1 },
    { type: "reach", x: 3, y: 0 },
  ],
  toolbox: ["move", "collect"],
  stars: { two: 5, three: 4 },
  narration: { intro: "a", hint1: "b", hint2: "c", hint3: "d", success: "e" },
  solution: program([move(), move(), collect(), move()]),
};

describe("goals", () => {
  it("evaluates reach, collect and build goals", () => {
    const w = { ...world(["GP"], { x: 1 }), inventory: { apple: 2, gem: 0 } };
    expect(isGoalMet({ type: "reach", x: 1, y: 0 }, w)).toBe(true);
    expect(isGoalMet({ type: "reach", x: 0, y: 0 }, w)).toBe(false);
    expect(isGoalMet({ type: "collect", item: "apple", count: 2 }, w)).toBe(true);
    expect(isGoalMet({ type: "collect", item: "gem", count: 1 }, w)).toBe(false);
    expect(isGoalMet({ type: "build", x: 1, y: 0, block: "plank" }, w)).toBe(true);
    expect(isGoalMet({ type: "build", x: 0, y: 0, block: "plank" }, w)).toBe(false);
    expect(evaluateGoals([{ type: "reach", x: 1, y: 0 }], w)).toEqual([
      { goal: { type: "reach", x: 1, y: 0 }, met: true },
    ]);
  });

  it("counts blocks including nested bodies and functions", () => {
    expect(countBlocks(program([]))).toBe(0);
    expect(countBlocks(program([move(), repeat(3, [move(), right()])]))).toBe(4);
    const withIf = program(
      [
        { kind: "if", cond: { kind: "isAtHome" }, then: [move()], else: [right(), move()] },
        call("f"),
      ],
      { f: [move()] },
    );
    expect(countBlocks(withIf)).toBe(6);
  });

  it("gives stars by block count", () => {
    const level = { stars: { two: 5, three: 3 } };
    expect(starsFor(level, false, 1)).toBe(0);
    expect(starsFor(level, true, 3)).toBe(3);
    expect(starsFor(level, true, 5)).toBe(2);
    expect(starsFor(level, true, 9)).toBe(1);
  });

  it("plays a level: success as soon as every goal is met, failure if a crash comes first", () => {
    const solved = playLevel(baseLevel, baseLevel.solution);
    expect(solved).toMatchObject({ success: true, blocks: 4, stars: 3 });

    const missedApple = playLevel(baseLevel, program([move(), move(), move()]));
    expect(missedApple.success).toBe(false);
    expect(missedApple.stars).toBe(0);
    expect(missedApple.goals.map((g) => g.met)).toEqual([false, true]);

    const crashed = playLevel(baseLevel, program([move(), move(), move(), move()]));
    expect(crashed.success).toBe(false);
    expect(crashed.result.error).toBe("outOfBounds");

    // Extra blocks after the goal never run: the child wins (with fewer stars).
    const extra = playLevel(
      baseLevel,
      program([move(), move(), collect(), move(), move(), move()]),
    );
    expect(extra).toMatchObject({ success: true, blocks: 6, stars: 1 });
    expect(extra.result.stoppedEarly).toBe(true);
  });
});
