import { describe, expect, it } from "vitest";
import { cmd, program } from "@/core/ast";
import type { Level } from "@/core/level";
import { validateLevel } from "@/core/validate";

const { move, right, collect } = cmd;

const valid: Level = {
  id: "t-1",
  worldId: "t",
  order: 1,
  concept: "sequence",
  grid: { width: 3, height: 1, tiles: ["GGG"] },
  cubi: { x: 0, y: 0, dir: "E" },
  items: [{ x: 1, y: 0, type: "apple" }],
  goals: [
    { type: "reach", x: 2, y: 0 },
    { type: "collect", item: "apple", count: 1 },
  ],
  toolbox: ["move", "collect"],
  stars: { two: 4, three: 3 },
  narration: { intro: "a", hint1: "b", hint2: "c", hint3: "d", success: "e" },
  solution: program([move(), collect(), move()]),
};

describe("validateLevel", () => {
  it("accepts a valid level", () => {
    expect(validateLevel(valid)).toEqual([]);
  });

  it("stops early on a broken grid", () => {
    expect(validateLevel({ ...valid, grid: { width: 3, height: 1, tiles: ["GG"] } })).toEqual([
      "row 0 has 2 tiles, expected 3",
    ]);
  });

  it("finds problems with goals, toolbox, stars and narration", () => {
    const problems = validateLevel({
      ...valid,
      goals: [
        { type: "reach", x: 9, y: 0 },
        { type: "collect", item: "gem", count: 2 },
      ],
      toolbox: ["move", "collect", "turnLeft", "turnRight", "mine", "place", "repeat"],
      stars: { two: 2, three: 3 },
      narration: { ...valid.narration, hint2: "  " },
    });
    expect(problems).toEqual(
      expect.arrayContaining([
        "goal reach at 9,0 is outside the grid",
        "goal needs 2 gem but only 0 on the map",
        "toolbox has more than 6 commands",
        "stars.two must be ≥ stars.three",
        "narration.hint2 is empty",
        "solution does not solve the level (goals not met)",
      ]),
    );
  });

  it("rejects empty goals and toolbox", () => {
    expect(validateLevel({ ...valid, goals: [], toolbox: [] })).toEqual(
      expect.arrayContaining(["level has no goals", "toolbox is empty"]),
    );
  });

  it("rejects solutions that crash, exceed the star budget or use commands outside the toolbox", () => {
    expect(validateLevel({ ...valid, solution: program([move(), move(), move()]) })).toContain(
      "solution does not solve the level (outOfBounds)",
    );
    expect(validateLevel({ ...valid, stars: { two: 3, three: 2 } })).toContain(
      "solution uses 3 blocks, more than stars.three (2)",
    );
    expect(validateLevel({ ...valid, toolbox: ["move"] })).toContain(
      'solution uses "collect", not in the toolbox',
    );
  });

  it("checks that starter programs contain a bug and use valid ids", () => {
    expect(validateLevel({ ...valid, starterProgram: valid.solution })).toContain(
      "starterProgram already solves the level (it should contain a bug)",
    );
    expect(validateLevel({ ...valid, starterProgram: program([move(), right()]) })).toContain(
      'starterProgram uses "turnRight", not in the toolbox',
    );
    const dup = {
      main: [
        { kind: "move", id: "a" },
        { kind: "move", id: "a" },
      ],
      functions: {},
    } as const;
    expect(
      validateLevel({ ...valid, starterProgram: { main: [...dup.main], functions: {} } }),
    ).toContain("starterProgram has duplicate statement id a");
  });
});
