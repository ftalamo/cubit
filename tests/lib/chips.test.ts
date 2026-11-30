import { describe, expect, it } from "vitest";
import { cmd, program } from "@/core/ast";
import { playLevel } from "@/core/goals";
import { allLevels, conceptReminder, findLevel, nextLevel } from "@/content/worlds";
import {
  chipsToProgram,
  countChips,
  depthOf,
  findChip,
  firstStep,
  flattenCommands,
  insertChip,
  locate,
  MAIN,
  maxChipsFor,
  moveChip,
  newChip,
  nextNeededCommand,
  nextTimes,
  programToCommands,
  programToSpecs,
  removeChip,
  setTimes,
  type Chip,
} from "@/lib/game/chips";

const chips = (...commands: ("move" | "turnLeft" | "turnRight" | "collect")[]) =>
  commands.map((command, i) => ({ uid: `u${i}`, command }));

describe("icon chips ↔ program", () => {
  it("turns chips into statements whose ids are the chip uids", () => {
    expect(chipsToProgram(chips("move", "turnLeft", "turnRight", "collect"))).toEqual({
      main: [
        { kind: "move", id: "u0" },
        { kind: "turn", id: "u1", dir: "left" },
        { kind: "turn", id: "u2", dir: "right" },
        { kind: "collect", id: "u3" },
      ],
      functions: {},
    });
  });

  it("reads a program back as command ids", () => {
    expect(programToCommands(program([cmd.move(), cmd.left(), cmd.collect()]))).toEqual([
      "move",
      "turnLeft",
      "collect",
    ]);
    expect(programToCommands(program([cmd.repeat(2, [cmd.move()])]))).toEqual(["repeat", "move"]);
  });

  it("suggests the next needed command", () => {
    const solution = program([cmd.move(), cmd.right(), cmd.move()]);
    expect(nextNeededCommand([], solution)).toBe("move");
    expect(nextNeededCommand(chips("move"), solution)).toBe("turnRight");
    expect(nextNeededCommand(chips("move", "turnLeft"), solution)).toBe("turnRight");
    expect(nextNeededCommand(chips("move", "turnRight", "move"), solution)).toBeUndefined();
  });

  it("allows room beyond the 2-star budget", () => {
    expect(maxChipsFor({ two: 2 })).toBe(6);
    expect(maxChipsFor({ two: 10 })).toBe(14);
  });
});

describe("world navigation helpers", () => {
  it("finds the next level and stops at the end of the world", () => {
    expect(nextLevel("w1-l1")?.id).toBe("w1-l2");
    expect(nextLevel("w1-l10")?.id).toBe("w1-challenge");
    expect(nextLevel("w1-challenge")).toBeUndefined();
    expect(nextLevel("nope")).toBeUndefined();
  });

  it("reminds Module 0 phrases for known concepts", () => {
    expect(conceptReminder("sequence")).toBe("¿Te acuerdas? Primero esto, después esto otro.");
    expect(conceptReminder("debug")).toContain("busco el paso equivocado");
    expect(conceptReminder("class")).toBeUndefined();
    expect(findLevel("w1-l10")?.concept).toBe("debug");
  });
});

describe("chip tree (repeat blocks)", () => {
  const tree = (): Chip[] => [
    { uid: "a", command: "move" },
    {
      uid: "r",
      command: "repeat",
      times: 3,
      body: [
        { uid: "b", command: "move" },
        { uid: "c", command: "collect" },
      ],
    },
  ];

  it("converts nested repeats to the AST and back", () => {
    const prog = chipsToProgram(tree());
    expect(prog.main[1]).toEqual({
      kind: "repeat",
      id: "r",
      times: 3,
      body: [
        { kind: "move", id: "b" },
        { kind: "collect", id: "c" },
      ],
    });
    expect(programToSpecs(prog)).toEqual([
      { command: "move" },
      { command: "repeat", times: 3, body: [{ command: "move" }, { command: "collect" }] },
    ]);
    expect(flattenCommands(programToSpecs(prog))).toEqual(["move", "repeat", "move", "collect"]);
  });

  it("creates fresh chips from specs, repeats default to 3", () => {
    const chip = newChip({ command: "repeat", body: [{ command: "move" }] });
    expect(chip.times).toBe(3);
    expect(chip.body?.[0]?.command).toBe("move");
    expect(newChip({ command: "move" }).body).toBeUndefined();
  });

  it("counts, finds and locates chips at any depth", () => {
    expect(countChips(tree())).toBe(4);
    expect(findChip(tree(), "c")?.command).toBe("collect");
    expect(findChip(tree(), "zz")).toBeUndefined();
    expect(locate(tree(), "c")).toEqual({ container: "r", index: 1 });
    expect(locate(tree(), "a")).toEqual({ container: MAIN, index: 0 });
    expect(depthOf(tree(), MAIN)).toBe(0);
    expect(depthOf(tree(), "r")).toBe(1);
  });

  it("inserts, removes and moves immutably", () => {
    const t = tree();
    const inserted = insertChip(t, "r", 0, { uid: "n", command: "turnLeft" });
    expect(findChip(inserted, "r")?.body?.map((c) => c.uid)).toEqual(["n", "b", "c"]);
    expect(findChip(t, "r")?.body).toHaveLength(2);
    expect(insertChip(t, MAIN, 99, { uid: "z", command: "move" }).at(-1)?.uid).toBe("z");
    expect(countChips(removeChip(t, "r"))).toBe(1);
    expect(findChip(removeChip(t, "b"), "r")?.body?.map((c) => c.uid)).toEqual(["c"]);
    const moved = moveChip(t, "a", "r", 2);
    expect(moved.map((c) => c.uid)).toEqual(["r"]);
    expect(findChip(moved, "r")?.body?.map((c) => c.uid)).toEqual(["b", "c", "a"]);
    expect(moveChip(t, "b", "r", 2)).toEqual(moveChip(t, "b", "r", 2));
    expect(findChip(moveChip(t, "b", "r", 2), "r")?.body?.map((c) => c.uid)).toEqual(["c", "b"]);
    expect(moveChip(t, "r", "r", 0)).toBe(t); // a repeat can't go inside itself
    expect(moveChip(t, "nope", MAIN, 0)).toBe(t);
  });

  it("cycles repeat counts 2 → 5 and back", () => {
    expect([2, 3, 4, 5].map(nextTimes)).toEqual([3, 4, 5, 2]);
    expect(findChip(setTimes(tree(), "r", 5), "r")?.times).toBe(5);
  });

  it("hints compare nested programs in reading order", () => {
    const solution = program([cmd.repeat(3, [cmd.move(), cmd.collect()])]);
    expect(nextNeededCommand([], solution)).toBe("repeat");
    expect(nextNeededCommand([{ uid: "r", command: "repeat", times: 3, body: [] }], solution)).toBe(
      "move",
    );
    expect(firstStep(solution)).toEqual({ command: "repeat", times: 3, body: [] });
    expect(firstStep(program([]))).toBeUndefined();
  });

  it("every level solution survives chips ⇄ AST and still wins", () => {
    for (const level of allLevels) {
      const rebuilt = chipsToProgram(programToSpecs(level.solution).map(newChip));
      expect(playLevel(level, rebuilt).success, level.id).toBe(true);
    }
  });
});
