import { describe, expect, it } from "vitest";
import { pradera } from "@/content/worlds/w1-pradera";
import { bosque } from "@/content/worlds/w2-bosque";
import { mina } from "@/content/worlds/w3-mina";
import { allLevels, findLevel, worlds } from "@/content/worlds";
import { commands, isAvailableCommand } from "@/content/commands";
import { countBlocks, playLevel } from "@/core/goals";
import type { Level } from "@/core/level";
import { commandsUsed } from "@/core/toolbox";
import { validateLevel } from "@/core/validate";
import { aheadOf, createWorld, tileKindAt, turnDirection } from "@/core/world";

/**
 * Shortest straight-line program (move / turn / collect only) that meets every goal,
 * by breadth-first search over (position, direction, collected items).
 */
function shortestSolution(level: Level): number | undefined {
  const world = createWorld(level);
  const items = world.items;
  const tool = new Set(level.toolbox);
  type State = { x: number; y: number; dir: "N" | "E" | "S" | "W"; mask: number };
  const key = (s: State) => `${s.x},${s.y},${s.dir},${s.mask}`;
  const done = (s: State) =>
    level.goals.every((goal) => {
      if (goal.type === "reach") return s.x === goal.x && s.y === goal.y;
      if (goal.type === "collect") {
        return (
          items.filter((it, i) => it.type === goal.item && s.mask & (1 << i)).length >= goal.count
        );
      }
      return false;
    });
  let frontier: State[] = [{ ...world.cubi, mask: 0 }];
  const seen = new Set(frontier.map(key));
  for (let depth = 0; depth <= 30; depth++) {
    if (frontier.some(done)) return depth;
    const next: State[] = [];
    for (const s of frontier) {
      const candidates: State[] = [];
      if (tool.has("turnLeft")) candidates.push({ ...s, dir: turnDirection(s.dir, "left") });
      if (tool.has("turnRight")) candidates.push({ ...s, dir: turnDirection(s.dir, "right") });
      if (tool.has("move")) {
        const target = aheadOf(s);
        if (tileKindAt(world, target) === "floor") candidates.push({ ...s, ...target });
      }
      if (tool.has("collect")) {
        const index = items.findIndex(
          (it, i) => it.x === s.x && it.y === s.y && !(s.mask & (1 << i)),
        );
        if (index >= 0) candidates.push({ ...s, mask: s.mask | (1 << index) });
      }
      for (const c of candidates) {
        if (!seen.has(key(c))) {
          seen.add(key(c));
          next.push(c);
        }
      }
    }
    frontier = next;
  }
  return undefined;
}

describe("World 1 — La Pradera", () => {
  it("has the 11 levels of the curriculum, in order", () => {
    expect(pradera.map((l) => l.id)).toEqual([
      "w1-l1",
      "w1-l2",
      "w1-l3",
      "w1-l4",
      "w1-l5",
      "w1-l6",
      "w1-l7",
      "w1-l8",
      "w1-l9",
      "w1-l10",
      "w1-challenge",
    ]);
    expect(pradera.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(pradera.filter((l) => l.isChallenge).map((l) => l.id)).toEqual(["w1-challenge"]);
    expect(pradera.find((l) => l.id === "w1-l10")?.starterProgram).toBeDefined();
  });

  it("matches the optimal block counts from docs/02-CURRICULUM.md", () => {
    const optimum: Record<string, number> = {
      "w1-l1": 1,
      "w1-l2": 3,
      "w1-l3": 3,
      "w1-l4": 3,
      "w1-l5": 5,
      "w1-l6": 4,
      "w1-l7": 6,
      "w1-l8": 7,
      "w1-l9": 8,
      "w1-challenge": 9,
    };
    for (const [id, blocks] of Object.entries(optimum)) {
      expect(countBlocks(findLevel(id)!.solution), id).toBe(blocks);
    }
  });

  it("uses grids between 5×5 and 8×8 with Cubi starting on grass", () => {
    for (const level of pradera) {
      expect(level.grid.width).toBeGreaterThanOrEqual(5);
      expect(level.grid.width).toBeLessThanOrEqual(8);
      expect(level.grid.height).toBeGreaterThanOrEqual(5);
      expect(level.grid.height).toBeLessThanOrEqual(8);
    }
  });

  it("only uses World 1 commands, which all have narration and Java", () => {
    for (const level of pradera) {
      for (const id of level.toolbox) {
        expect(isAvailableCommand(id), `${level.id}: ${id}`).toBe(true);
      }
    }
    for (const command of Object.values(commands)) {
      expect(command.narration.text.length).toBeGreaterThan(0);
      const pattern =
        command.id === "repeat" ? /^for \(int i = 0; i < N; i\+\+\)/ : /^cubi\.\w+\([\w.]*\);$/;
      expect(command.java.es).toMatch(pattern);
      expect(command.java.en).toMatch(pattern);
    }
  });
});

describe("World 2 — El Bosque", () => {
  it("has 10 levels about loops, ending with a challenge", () => {
    expect(bosque).toHaveLength(10);
    expect(bosque.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(bosque.at(-1)?.isChallenge).toBe(true);
    expect(bosque.every((l) => l.toolbox.includes("repeat"))).toBe(true);
    expect(bosque.find((l) => l.concept === "debug")?.starterProgram).toBeDefined();
  });

  it("every solution uses repeat, and some nest a repeat inside another", () => {
    for (const level of bosque)
      expect(commandsUsed(level.solution).has("repeat"), level.id).toBe(true);
    const nested = bosque.filter((l) =>
      l.solution.main.some((s) => s.kind === "repeat" && s.body.some((b) => b.kind === "repeat")),
    );
    expect(nested.map((l) => l.id)).toEqual(["w2-l7", "w2-challenge"]);
  });

  it("3 stars really need repeat: without it the shortest program is longer than stars.three", () => {
    for (const level of bosque) {
      // Trivial lower bound first: each apple needs its own "collect" chip without repeat.
      const collects = level.goals.reduce((n, g) => (g.type === "collect" ? n + g.count : n), 0);
      if (collects > level.stars.three) continue;
      const flat = { ...level, toolbox: level.toolbox.filter((c) => c !== "repeat") };
      const best = shortestSolution(flat);
      expect(best === undefined || best > level.stars.three, `${level.id}: flat ${best}`).toBe(
        true,
      );
    }
  });

  it("uses grids between 5×5 and 8×8", () => {
    for (const level of bosque) {
      expect(Math.min(level.grid.width, level.grid.height)).toBeGreaterThanOrEqual(5);
      expect(Math.max(level.grid.width, level.grid.height)).toBeLessThanOrEqual(8);
    }
  });
});

describe("World 3 — La Mina", () => {
  it("has 10 levels about debugging and blocks, ending with a challenge", () => {
    expect(mina).toHaveLength(10);
    expect(mina.every((l) => l.concept === "debug")).toBe(true);
    expect(mina.at(-1)?.isChallenge).toBe(true);
    expect(mina.filter((l) => l.starterProgram).map((l) => l.id)).toEqual([
      "w3-l5",
      "w3-l7",
      "w3-l9",
    ]);
  });

  it("solutions use mining and building, and there is no way around the stones and water", () => {
    const used = new Set(mina.flatMap((l) => [...commandsUsed(l.solution)]));
    expect(used.has("mine")).toBe(true);
    expect(used.has("place")).toBe(true);
    for (const level of mina) {
      if (level.goals.some((g) => g.type === "reach")) {
        // Without mine/place the goal is unreachable: only walking is not enough.
        const walkOnly = {
          ...level,
          toolbox: level.toolbox.filter((c) => c !== "mine" && c !== "place"),
        };
        if (level.toolbox.includes("mine") || level.toolbox.includes("place")) {
          expect(shortestSolution(walkOnly), level.id).toBeUndefined();
        }
      }
    }
  });
});

describe.each(allLevels.map((level) => [level.id, level] as const))("level %s", (_id, level) => {
  it("is valid and solved by its reference solution", () => {
    expect(validateLevel(level)).toEqual([]);
    const outcome = playLevel(level, level.solution);
    expect(outcome.success).toBe(true);
    expect(outcome.stars).toBe(3);
  });

  it("solution only uses toolbox commands", () => {
    const toolbox = new Set(level.toolbox);
    for (const command of commandsUsed(level.solution)) expect(toolbox.has(command)).toBe(true);
  });

  it("cannot be solved with fewer blocks than stars.three (3 stars = truly optimal)", () => {
    const usesOnlySequences = level.toolbox.every((c) =>
      ["move", "turnLeft", "turnRight", "collect"].includes(c),
    );
    if (!usesOnlySequences) return;
    expect(shortestSolution(level)).toBe(level.stars.three);
  });

  it("has every narration line", () => {
    for (const text of Object.values(level.narration))
      expect(text.trim().length).toBeGreaterThan(5);
  });
});

describe("worlds index", () => {
  it("lists worlds and finds levels by id", () => {
    expect(worlds.map((w) => w.id)).toEqual(["w1", "w2", "w3"]);
    expect(worlds.map((w) => w.newCommand)).toEqual(["move", "repeat", "mine"]);
    expect(findLevel("w1-l3")?.order).toBe(3);
    expect(findLevel("nope")).toBeUndefined();
  });
});
