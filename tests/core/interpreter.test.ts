import { describe, expect, it } from "vitest";
import { cmd, program, type Condition, type StmtInput } from "@/core/ast";
import { DEFAULT_MAX_STEPS, evalCondition, execute, run } from "@/core/interpreter";
import { world } from "./helpers";

const { move, left, right, collect, mine, place, repeat, call } = cmd;
const open = ["GGGGG", "GGGGG", "GGGGG", "GGGGG", "GGGGG"];

describe("interpreter: basic actions", () => {
  it("stops successfully as soon as stopWhen is satisfied", () => {
    // Extra moves after the goal would bump into the stone: with stopWhen they never run.
    const tiles = ["GGS"];
    const prog = program([move(), move(), move(), move()]);
    const atGoal = (w: { cubi: { x: number } }) => w.cubi.x === 1;
    const plain = execute(prog, world(tiles));
    expect(plain.result.status).toBe("failed");
    const early = execute(prog, world(tiles), { stopWhen: atGoal });
    expect(early.result).toMatchObject({ status: "completed", stoppedEarly: true, steps: 1 });
    expect(early.steps).toHaveLength(1);
    expect(execute(program([]), world(tiles), { stopWhen: atGoal }).result.stoppedEarly).toBe(
      undefined,
    );
  });

  it("moves, turns and reports one step per action", () => {
    const { result, steps } = execute(program([move(), right(), move()]), world(open));
    expect(result.status).toBe("completed");
    expect(result.steps).toBe(3);
    expect(steps.map((s) => s.event.kind)).toEqual(["moved", "turned", "moved"]);
    expect(result.world.cubi).toEqual({ x: 1, y: 1, dir: "S" });
  });

  it("turns left and right through every direction", () => {
    const fourLefts = execute(program([left(), left(), left(), left()]), world(open));
    expect(fourLefts.steps.map((s) => s.world.cubi.dir)).toEqual(["N", "W", "S", "E"]);
    const fourRights = execute(program([right(), right(), right(), right()]), world(open));
    expect(fourRights.steps.map((s) => s.world.cubi.dir)).toEqual(["S", "W", "N", "E"]);
  });

  it("never mutates the initial world and gives each step its own snapshot", () => {
    const initial = world(open);
    const frozen = JSON.stringify(initial);
    const { steps } = execute(program([move(), move()]), initial);
    expect(JSON.stringify(initial)).toBe(frozen);
    expect(steps[0]?.world.cubi.x).toBe(1);
    expect(steps[1]?.world.cubi.x).toBe(2);
    expect(steps.map((s) => s.index)).toEqual([0, 1]);
  });

  it("links every step to the statement id that produced it", () => {
    const prog = program([move(), right()]);
    const { steps } = execute(prog, world(open));
    expect(steps.map((s) => s.stmtId)).toEqual(prog.main.map((s) => s.id));
    expect(steps.map((s) => s.action)).toEqual(["move", "turn"]);
  });

  it("collects the item where Cubi stands", () => {
    const start = world(open, { x: 1 }, [
      { x: 1, y: 0, type: "apple" },
      { x: 2, y: 0, type: "gem" },
    ]);
    const { result, steps } = execute(program([collect(), move(), collect()]), start);
    expect(result.status).toBe("completed");
    expect(result.world.inventory).toEqual({ apple: 1, gem: 1 });
    expect(result.world.items).toEqual([]);
    expect(steps[0]?.event).toEqual({ kind: "collected", item: "apple" });
  });

  it("runs an empty program", () => {
    const { result, steps } = execute(program([]), world(open));
    expect(result).toMatchObject({ status: "completed", steps: 0 });
    expect(steps).toEqual([]);
  });
});

describe("interpreter: runtime errors (never thrown)", () => {
  it("bumps into a solid block and stays in place", () => {
    const { result, steps } = execute(program([move(), move()]), world(["GTG"]));
    expect(result).toMatchObject({ status: "failed", error: "bumpedIntoBlock", steps: 0 });
    expect(result.world.cubi).toMatchObject({ x: 0, y: 0 });
    expect(steps).toHaveLength(1);
    expect(steps[0]?.event).toEqual({ kind: "error", error: "bumpedIntoBlock" });
    expect(result.failedStmtId).toBe("s1");
  });

  it("goes out of bounds", () => {
    const { result, steps } = execute(program([left(), move()]), world(open));
    expect(result).toMatchObject({ status: "failed", error: "outOfBounds", steps: 1 });
    expect(steps.at(-1)?.event).toEqual({ kind: "error", error: "outOfBounds" });
    expect(steps.at(-1)?.stmtId).toBe("s2");
  });

  it("falls in the water: the error step shows Cubi in the water", () => {
    const { result, steps } = execute(program([move(), move()]), world(["GGW"]));
    expect(result).toMatchObject({ status: "failed", error: "fellInWater", steps: 1 });
    expect(result.world.cubi).toMatchObject({ x: 2, y: 0 });
    expect(steps.at(-1)?.world.cubi.x).toBe(2);
    expect(steps.at(-1)?.event).toEqual({ kind: "error", error: "fellInWater" });
  });

  it("has nothing to collect", () => {
    const { result } = execute(program([collect()]), world(open));
    expect(result.error).toBe("nothingToCollect");
  });

  it("stops after the error: later statements do not run", () => {
    const { result } = execute(program([move(), move(), right(), right()]), world(["GTG"]));
    expect(result.world.cubi.dir).toBe("E");
  });

  it("stops an infinite loop with stepLimit (Cubi gets dizzy)", () => {
    const spin: StmtInput = {
      kind: "while",
      cond: { kind: "not", cond: { kind: "isAtHome" } },
      body: [left()],
    };
    const { result, steps } = execute(program([spin]), world(open));
    expect(result).toMatchObject({
      status: "failed",
      error: "stepLimit",
      steps: DEFAULT_MAX_STEPS,
    });
    expect(steps).toHaveLength(DEFAULT_MAX_STEPS + 1);
    expect(steps.at(-1)?.event).toEqual({ kind: "error", error: "stepLimit" });
  });

  it("stops an empty infinite loop too", () => {
    const forever: StmtInput = {
      kind: "while",
      cond: { kind: "not", cond: { kind: "isAtHome" } },
      body: [],
    };
    const { result } = execute(program([forever]), world(open), { maxSteps: 20 });
    expect(result).toMatchObject({ error: "stepLimit", steps: 20 });
  });

  it("stops infinite recursion", () => {
    const prog = program([call("loop")], { loop: [call("loop")] });
    const { result } = execute(prog, world(open), { maxSteps: 50 });
    expect(result.error).toBe("stepLimit");
  });

  it("reports calls to unknown functions", () => {
    const { result } = execute(program([call("nope")]), world(open));
    expect(result.error).toBe("unknownFunction");
  });

  it("lets the UI consume steps lazily", () => {
    const gen = run(program([move(), move()]), world(open));
    expect(gen.next().value).toMatchObject({ event: { kind: "moved" } });
    expect(gen.next().value).toMatchObject({ event: { kind: "moved" } });
    const end = gen.next();
    expect(end.done).toBe(true);
    expect(end.value).toMatchObject({ status: "completed", steps: 2 });
  });
});

describe("interpreter: blocks (mine / place)", () => {
  it("mines a solid block ahead, leaving bare ground", () => {
    const { result } = execute(program([mine(), move()]), world(["GSG"]));
    expect(result.status).toBe("completed");
    expect(result.world.tiles[0]).toBe("GDG");
  });

  it("cannot mine air", () => {
    expect(execute(program([mine()]), world(["GG"])).result.error).toBe("nothingToMine");
  });

  it("places a plank over water to build a bridge", () => {
    const { result } = execute(program([place("plank"), move(), move()]), world(["GWG"]));
    expect(result.status).toBe("completed");
    expect(result.world.tiles[0]).toBe("GPG");
  });

  it("places a stone that then blocks the way", () => {
    const { result } = execute(program([place("stone"), move()]), world(["GG"]));
    expect(result.error).toBe("bumpedIntoBlock");
  });

  it("places gems and apples as items", () => {
    const { result } = execute(program([place("gem"), move(), collect()]), world(["GG"]));
    expect(result.status).toBe("completed");
    expect(result.world.inventory.gem).toBe(1);
  });

  it("cannot place on solid blocks, outside the grid, or over items", () => {
    expect(execute(program([place("dirt")]), world(["GT"])).result.error).toBe("cannotPlace");
    expect(execute(program([place("dirt")]), world(["G"])).result.error).toBe("cannotPlace");
    expect(execute(program([place("apple")]), world(["GW"])).result.error).toBe("cannotPlace");
    const withItem = world(["GG"], {}, [{ x: 1, y: 0, type: "gem" }]);
    expect(execute(program([place("sand")]), withItem).result.error).toBe("cannotPlace");
    expect(execute(program([place("apple")]), withItem).result.error).toBe("cannotPlace");
  });
});

describe("interpreter: control flow", () => {
  it("repeats a body N times, reporting each iteration", () => {
    const { result, steps } = execute(program([repeat(3, [move()])]), world(open));
    expect(result.world.cubi.x).toBe(3);
    expect(steps.filter((s) => s.event.kind === "iteration").map((s) => s.event)).toEqual([
      { kind: "iteration", index: 0 },
      { kind: "iteration", index: 1 },
      { kind: "iteration", index: 2 },
    ]);
  });

  it("supports nested repeats", () => {
    const square = repeat(4, [repeat(2, [move()]), right()]);
    const { result } = execute(program([square]), world(open));
    expect(result.world.cubi).toEqual({ x: 0, y: 0, dir: "E" });
    expect(result.steps).toBe(4 + 4 * 2 + 4 * 2 + 4);
  });

  it("repeat 0 times does nothing", () => {
    expect(execute(program([repeat(0, [move()])]), world(open)).result.world.cubi.x).toBe(0);
  });

  it("if / else picks the right branch", () => {
    const ifWater: StmtInput = {
      kind: "if",
      cond: { kind: "isWaterAhead" },
      then: [place("plank")],
      else: [left()],
    };
    const onWater = execute(program([ifWater]), world(["GW"]));
    expect(onWater.result.world.tiles[0]).toBe("GP");
    expect(onWater.steps[0]?.event).toEqual({ kind: "branch", taken: true });
    const onGrass = execute(program([ifWater]), world(["GG"]));
    expect(onGrass.result.world.cubi.dir).toBe("N");
    expect(onGrass.steps[0]?.event).toEqual({ kind: "branch", taken: false });
  });

  it("if without else skips when false", () => {
    const stmt: StmtInput = { kind: "if", cond: { kind: "isBlockAhead" }, then: [left()] };
    expect(execute(program([stmt]), world(["GG"])).result.world.cubi.dir).toBe("E");
  });

  it("while walks until home", () => {
    const toHome: StmtInput = {
      kind: "while",
      cond: { kind: "not", cond: { kind: "isAtHome" } },
      body: [move()],
    };
    const { result, steps } = execute(program([toHome]), world(["GGGH"]));
    expect(result.status).toBe("completed");
    expect(result.world.cubi.x).toBe(3);
    expect(steps.at(-1)?.event).toEqual({ kind: "loopCheck", continues: false });
  });

  it("calls functions, sharing the same world", () => {
    const prog = program([call("dos pasos"), call("dos pasos")], { "dos pasos": [move(), move()] });
    const { result, steps } = execute(prog, world(open));
    expect(result.world.cubi.x).toBe(4);
    expect(steps[0]?.event).toEqual({ kind: "called", name: "dos pasos" });
  });

  it("sets and increments variables, and compares them", () => {
    const countGems: StmtInput[] = [
      { kind: "setVar", name: "gemas", value: { kind: "number", value: 0 } },
      {
        kind: "while",
        cond: {
          kind: "compare",
          left: { kind: "var", name: "gemas" },
          op: "<",
          right: { kind: "number", value: 3 },
        },
        body: [{ kind: "incVar", name: "gemas" }, move()],
      },
      { kind: "setVar", name: "copia", value: { kind: "var", name: "gemas" } },
    ];
    const { result } = execute(program(countGems), world(open));
    expect(result.world.vars).toEqual({ gemas: 3, copia: 3 });
    expect(result.world.cubi.x).toBe(3);
  });

  it("increments an undefined variable from zero", () => {
    const { result } = execute(program([{ kind: "incVar", name: "x" }]), world(open));
    expect(result.world.vars.x).toBe(1);
  });
});

describe("conditions", () => {
  const w = world(["GWG", "TGH", "GGG"], { x: 1, y: 1, dir: "N" }, [{ x: 1, y: 1, type: "gem" }]);
  const check = (cond: Condition, at = w) => evalCondition(cond, at);

  it("senses water, blocks, gems and home", () => {
    expect(check({ kind: "isWaterAhead" })).toBe(true);
    expect(check({ kind: "isBlockAhead" })).toBe(false);
    expect(check({ kind: "isGemHere" })).toBe(true);
    expect(check({ kind: "isAtHome" })).toBe(false);
    const facingTree = { ...w, cubi: { x: 1, y: 1, dir: "W" as const } };
    expect(check({ kind: "isBlockAhead" }, facingTree)).toBe(true);
    const atHome = { ...w, cubi: { x: 2, y: 1, dir: "E" as const } };
    expect(check({ kind: "isAtHome" }, atHome)).toBe(true);
    expect(check({ kind: "isBlockAhead" }, atHome)).toBe(true); // edge of the map counts as a wall
    expect(check({ kind: "isGemHere" }, atHome)).toBe(false);
  });

  it("combines with not / and, and compares numbers", () => {
    const withVars = { ...w, vars: { n: 2 } };
    const n = { kind: "var", name: "n" } as const;
    const num = (value: number) => ({ kind: "number", value }) as const;
    expect(check({ kind: "compare", left: n, op: "==", right: num(2) }, withVars)).toBe(true);
    expect(check({ kind: "compare", left: n, op: "<", right: num(2) }, withVars)).toBe(false);
    expect(check({ kind: "compare", left: n, op: ">", right: num(1) }, withVars)).toBe(true);
    expect(
      check({ kind: "compare", left: { kind: "var", name: "zz" }, op: "==", right: num(0) }),
    ).toBe(true);
    expect(check({ kind: "not", cond: { kind: "isWaterAhead" } })).toBe(false);
    expect(check({ kind: "and", a: { kind: "isWaterAhead" }, b: { kind: "isGemHere" } })).toBe(
      true,
    );
    expect(check({ kind: "and", a: { kind: "isAtHome" }, b: { kind: "isGemHere" } })).toBe(false);
  });
});
