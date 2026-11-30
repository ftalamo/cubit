import { describe, expect, it } from "vitest";
import { cmd, program } from "@/core/ast";
import { playLevel } from "@/core/goals";
import { allLevels, conceptReminder, findLevel, nextLevel } from "@/content/worlds";
import {
  chipsToProgram,
  maxChipsFor,
  nextNeededCommand,
  programToCommands,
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
    expect(programToCommands(program([cmd.repeat(2, [cmd.move()])]))).toEqual([]);
  });

  it("every level solution survives the round trip and still wins", () => {
    for (const level of allLevels) {
      const rebuilt = chipsToProgram(
        programToCommands(level.solution).map((command, i) => ({ uid: `x${i}`, command })),
      );
      expect(playLevel(level, rebuilt).success, level.id).toBe(true);
    }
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
