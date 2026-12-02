import type { BlockType, Condition, Expr, Program, Stmt, StmtKind } from "./ast";
import {
  aheadOf,
  inBounds,
  itemAt,
  tileAt,
  tileForBlock,
  tileKindAt,
  turnDirection,
  withTile,
  type ItemType,
  type WorldState,
} from "./world";

/** Things that can go wrong while Cubi runs a program. Never thrown to the UI. */
export type RuntimeErrorKind =
  | "bumpedIntoBlock"
  | "fellInWater"
  | "outOfBounds"
  | "nothingToCollect"
  | "nothingToMine"
  | "cannotPlace"
  | "unknownFunction"
  | "stepLimit";

export type StepEvent =
  | { kind: "moved" }
  | { kind: "turned" }
  | { kind: "collected"; item: ItemType }
  | { kind: "mined" }
  | { kind: "placed"; block: BlockType }
  | { kind: "iteration"; index: number }
  | { kind: "branch"; taken: boolean }
  | { kind: "loopCheck"; continues: boolean }
  | { kind: "called"; name: string }
  | { kind: "varChanged"; name: string; value: number }
  | { kind: "error"; error: RuntimeErrorKind };

/** One observable step: the UI highlights `stmtId` and animates towards `world`. */
export interface Step {
  index: number;
  stmtId: string;
  action: StmtKind;
  world: WorldState;
  event: StepEvent;
}

export interface RunResult {
  status: "completed" | "failed";
  error?: RuntimeErrorKind;
  failedStmtId?: string;
  world: WorldState;
  steps: number;
  /** True when the run ended early because `stopWhen` was satisfied. */
  stoppedEarly?: boolean;
}

export interface RunOptions {
  /** Maximum observable steps before stopping with `stepLimit` (default 500). */
  maxSteps?: number;
  /**
   * Checked after every step: when it returns true the run ends successfully right there.
   * Levels use it so reaching the goal wins even if extra blocks follow (kind to 5-year-olds:
   * extra blocks only cost stars).
   */
  stopWhen?: (world: WorldState) => boolean;
}

export const DEFAULT_MAX_STEPS = 500;

class Halt {
  constructor(
    readonly error: RuntimeErrorKind,
    readonly stmt: Stmt,
    /** World to show in the error step (e.g. Cubi splashing in the water). */
    readonly world?: WorldState,
  ) {}
}

function evalExpr(expr: Expr, world: WorldState): number {
  return expr.kind === "number" ? expr.value : (world.vars[expr.name] ?? 0);
}

export function evalCondition(cond: Condition, world: WorldState): boolean {
  switch (cond.kind) {
    case "isWaterAhead":
      return tileKindAt(world, aheadOf(world.cubi)) === "water";
    case "isBlockAhead": {
      // Outside the grid counts as a wall: Cubi cannot go there.
      const kind = tileKindAt(world, aheadOf(world.cubi));
      return kind === undefined || kind === "solid";
    }
    case "isGemHere":
      return itemAt(world, world.cubi)?.type === "gem";
    case "isAtHome":
      return tileAt(world, world.cubi) === "H";
    case "compare": {
      const left = evalExpr(cond.left, world);
      const right = evalExpr(cond.right, world);
      if (cond.op === "==") return left === right;
      return cond.op === "<" ? left < right : left > right;
    }
    case "not":
      return !evalCondition(cond.cond, world);
    case "and":
      return evalCondition(cond.a, world) && evalCondition(cond.b, world);
  }
}

/**
 * Runs a program step by step. Each `yield` is one observable step; a failure yields a final
 * step with an `error` event. The generator's return value summarizes the run. Pure and deterministic: the input world is never mutated.
 */
export function* run(
  prog: Program,
  initial: WorldState,
  options: RunOptions = {},
): Generator<Step, RunResult, void> {
  const maxSteps = options.maxSteps ?? DEFAULT_MAX_STEPS;
  let world = initial;
  let count = 0;

  function step(stmt: Stmt, next: WorldState, event: StepEvent): Step {
    if (count >= maxSteps) throw new Halt("stepLimit", stmt);
    world = next;
    count += 1;
    return { index: count - 1, stmtId: stmt.id, action: stmt.kind, world, event };
  }

  function* exec(list: readonly Stmt[]): Generator<Step, void, void> {
    for (const stmt of list) yield* execOne(stmt);
  }

  function* execOne(stmt: Stmt): Generator<Step, void, void> {
    switch (stmt.kind) {
      case "move": {
        const target = aheadOf(world.cubi);
        const moved = { ...world, cubi: { ...world.cubi, x: target.x, y: target.y } };
        if (!inBounds(world, target)) throw new Halt("outOfBounds", stmt);
        const kind = tileKindAt(world, target);
        if (kind === "solid") throw new Halt("bumpedIntoBlock", stmt);
        if (kind === "water") throw new Halt("fellInWater", stmt, moved);
        yield step(stmt, moved, { kind: "moved" });
        return;
      }
      case "turn":
        yield step(
          stmt,
          { ...world, cubi: { ...world.cubi, dir: turnDirection(world.cubi.dir, stmt.dir) } },
          { kind: "turned" },
        );
        return;
      case "collect": {
        const item = itemAt(world, world.cubi);
        if (!item) throw new Halt("nothingToCollect", stmt);
        yield step(
          stmt,
          {
            ...world,
            items: world.items.filter((other) => other !== item),
            inventory: { ...world.inventory, [item.type]: world.inventory[item.type] + 1 },
          },
          { kind: "collected", item: item.type },
        );
        return;
      }
      case "mine": {
        const target = aheadOf(world.cubi);
        if (tileKindAt(world, target) !== "solid") throw new Halt("nothingToMine", stmt);
        // A mined block leaves bare ground behind.
        yield step(stmt, withTile(world, target, "D"), { kind: "mined" });
        return;
      }
      case "place": {
        const target = aheadOf(world.cubi);
        const kind = tileKindAt(world, target);
        if (stmt.block === "gem" || stmt.block === "apple") {
          if (kind !== "floor" || itemAt(world, target)) throw new Halt("cannotPlace", stmt);
          yield step(
            stmt,
            { ...world, items: [...world.items, { ...target, type: stmt.block }] },
            { kind: "placed", block: stmt.block },
          );
          return;
        }
        if (kind === undefined || kind === "solid" || itemAt(world, target)) {
          throw new Halt("cannotPlace", stmt);
        }
        yield step(stmt, withTile(world, target, tileForBlock(stmt.block)), {
          kind: "placed",
          block: stmt.block,
        });
        return;
      }
      case "repeat":
        for (let i = 0; i < stmt.times; i++) {
          yield step(stmt, world, { kind: "iteration", index: i });
          yield* exec(stmt.body);
        }
        return;
      case "if": {
        const taken = evalCondition(stmt.cond, world);
        yield step(stmt, world, { kind: "branch", taken });
        if (taken) yield* exec(stmt.then);
        else if (stmt.else) yield* exec(stmt.else);
        return;
      }
      case "while":
        for (;;) {
          const continues = evalCondition(stmt.cond, world);
          yield step(stmt, world, { kind: "loopCheck", continues });
          if (!continues) return;
          yield* exec(stmt.body);
        }
      case "call": {
        const body = prog.functions[stmt.name];
        if (!body) throw new Halt("unknownFunction", stmt);
        yield step(stmt, world, { kind: "called", name: stmt.name });
        yield* exec(body);
        return;
      }
      case "setVar":
      case "incVar": {
        const value =
          stmt.kind === "setVar" ? evalExpr(stmt.value, world) : (world.vars[stmt.name] ?? 0) + 1;
        yield step(
          stmt,
          { ...world, vars: { ...world.vars, [stmt.name]: value } },
          { kind: "varChanged", name: stmt.name, value },
        );
        return;
      }
    }
  }

  try {
    const body = exec(prog.main);
    for (let next = body.next(); !next.done; next = body.next()) {
      yield next.value;
      if (options.stopWhen?.(world)) {
        return { status: "completed", world, steps: count, stoppedEarly: true };
      }
    }
    return { status: "completed", world, steps: count };
  } catch (halt) {
    if (!(halt instanceof Halt)) throw halt;
    if (halt.world) world = halt.world;
    yield {
      index: count,
      stmtId: halt.stmt.id,
      action: halt.stmt.kind,
      world,
      event: { kind: "error", error: halt.error },
    };
    return { status: "failed", error: halt.error, failedStmtId: halt.stmt.id, world, steps: count };
  }
}

/** Runs to the end and collects every step (handy for tests and validation). */
export function execute(
  prog: Program,
  initial: WorldState,
  options: RunOptions = {},
): { result: RunResult; steps: Step[] } {
  const steps: Step[] = [];
  const gen = run(prog, initial, options);
  for (;;) {
    const next = gen.next();
    if (next.done) return { result: next.value, steps };
    steps.push(next.value);
  }
}
