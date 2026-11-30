import { describe, expect, it } from "vitest";
import { cmd, program, walkProgram } from "@/core/ast";
import { commandIdOf, commandsUsed } from "@/core/toolbox";

const { move, left, right, collect, mine, place, repeat, call } = cmd;

describe("program builder", () => {
  it("assigns deterministic depth-first ids, main first then functions by name", () => {
    const prog = program(
      [
        move(),
        repeat(2, [left()]),
        { kind: "if", cond: { kind: "isAtHome" }, then: [right()], else: [collect()] },
        { kind: "if", cond: { kind: "isAtHome" }, then: [mine()] },
        { kind: "while", cond: { kind: "isGemHere" }, body: [collect()] },
      ],
      { zeta: [place("stone")], alfa: [call("zeta")] },
    );
    const ids: string[] = [];
    walkProgram(prog, (s) => ids.push(`${s.id}:${s.kind}`));
    expect(ids).toEqual([
      "s1:move",
      "s2:repeat",
      "s3:turn",
      "s4:if",
      "s5:turn",
      "s6:collect",
      "s7:if",
      "s8:mine",
      "s9:while",
      "s10:collect",
      "s11:call",
      "s12:place",
    ]);
    expect(Object.keys(prog.functions)).toEqual(["alfa", "zeta"]);
    expect(prog.main[3]).not.toHaveProperty("else");
  });

  it("builds the same ids every time", () => {
    expect(program([move(), right()])).toEqual(program([move(), right()]));
  });
});

describe("toolbox mapping", () => {
  it("maps statements to command ids", () => {
    const prog = program([move(), left(), right(), repeat(2, [collect()])], { f: [mine()] });
    expect([...commandsUsed(prog)].sort()).toEqual(
      ["collect", "mine", "move", "repeat", "turnLeft", "turnRight"].sort(),
    );
    expect(commandIdOf({ kind: "call", id: "x", name: "f" })).toBe("call");
  });
});
