import type { BlockType, Program, Stmt } from "@/core/ast";
import { commandIdOf } from "@/core/toolbox";
import { isAvailableCommand, type AvailableCommandId } from "@/content/commands";

/**
 * Icon-mode program as a tree of chips. Only "repeat" chips have `times` and a `body`.
 * Chip uids become statement ids, so interpreter steps map back to chips.
 */
export interface Chip {
  uid: string;
  command: AvailableCommandId;
  times?: number;
  body?: Chip[];
  /** Block placed by a "place" chip (default plank). */
  block?: BlockType;
}

/** A chip as written in content/tests: no uid. */
export interface ChipSpec {
  command: AvailableCommandId;
  times?: number;
  body?: ChipSpec[];
  block?: BlockType;
}

export const MAIN = "main";
export const REPEAT_MIN = 2;
export const REPEAT_MAX = 5;
/** Max nesting: a repeat inside a repeat, but no deeper. */
export const MAX_REPEAT_DEPTH = 2;

let counter = 0;
/** Per-page-load prefix so chips restored from storage never collide with new ones. */
const SESSION = Math.random().toString(36).slice(2, 6);
export function newChip(spec: ChipSpec): Chip {
  const chip: Chip = { uid: `c${SESSION}${++counter}`, command: spec.command };
  if (spec.command === "repeat") {
    chip.times = spec.times ?? 3;
    chip.body = (spec.body ?? []).map(newChip);
  }
  if (spec.command === "place") chip.block = spec.block ?? "plank";
  return chip;
}

/* ------------------------------------------------------------------ */
/* Chips ⇄ AST                                                         */
/* ------------------------------------------------------------------ */

function chipToStmt(chip: Chip): Stmt {
  switch (chip.command) {
    case "move":
      return { kind: "move", id: chip.uid };
    case "turnLeft":
      return { kind: "turn", id: chip.uid, dir: "left" };
    case "turnRight":
      return { kind: "turn", id: chip.uid, dir: "right" };
    case "collect":
      return { kind: "collect", id: chip.uid };
    case "mine":
      return { kind: "mine", id: chip.uid };
    case "place":
      return { kind: "place", id: chip.uid, block: chip.block ?? "plank" };
    case "repeat":
      return {
        kind: "repeat",
        id: chip.uid,
        times: chip.times ?? REPEAT_MIN,
        body: (chip.body ?? []).map(chipToStmt),
      };
  }
}

export function chipsToProgram(chips: readonly Chip[]): Program {
  return { main: chips.map(chipToStmt), functions: {} };
}

function stmtToSpec(stmt: Stmt): ChipSpec | undefined {
  if (stmt.kind === "repeat") {
    return {
      command: "repeat",
      times: stmt.times,
      body: stmt.body.map(stmtToSpec).filter((s): s is ChipSpec => s !== undefined),
    };
  }
  if (stmt.kind === "place") return { command: "place", block: stmt.block };
  const id = commandIdOf(stmt);
  return isAvailableCommand(id) ? { command: id } : undefined;
}

/** AST → chip specs (e.g. a level's starter program or solution). */
export function programToSpecs(prog: Program): ChipSpec[] {
  return prog.main.map(stmtToSpec).filter((s): s is ChipSpec => s !== undefined);
}

/** Flat list of commands in reading order (repeat counts as one command, then its body). */
export function flattenCommands(specs: readonly ChipSpec[]): AvailableCommandId[] {
  return specs.flatMap((s) => [s.command, ...flattenCommands(s.body ?? [])]);
}

/** @deprecated kept for flat World 1 programs: same as flattenCommands(programToSpecs(p)). */
export function programToCommands(prog: Program): AvailableCommandId[] {
  return flattenCommands(programToSpecs(prog));
}

/* ------------------------------------------------------------------ */
/* Tree operations (immutable)                                         */
/* ------------------------------------------------------------------ */

export function countChips(chips: readonly Chip[]): number {
  return chips.reduce((n, c) => n + 1 + countChips(c.body ?? []), 0);
}

export function findChip(chips: readonly Chip[], uid: string): Chip | undefined {
  for (const c of chips) {
    if (c.uid === uid) return c;
    const inner = findChip(c.body ?? [], uid);
    if (inner) return inner;
  }
  return undefined;
}

/** Container id ("main" or a repeat uid) holding a chip, and its index there. */
export function locate(
  chips: readonly Chip[],
  uid: string,
  container = MAIN,
): { container: string; index: number } | undefined {
  const index = chips.findIndex((c) => c.uid === uid);
  if (index >= 0) return { container, index };
  for (const c of chips) {
    const inner = locate(c.body ?? [], uid, c.uid);
    if (inner) return inner;
  }
  return undefined;
}

/** Nesting depth of a container: main = 0, a repeat in main = 1, … */
export function depthOf(chips: readonly Chip[], container: string): number {
  if (container === MAIN) return 0;
  const at = locate(chips, container);
  return at ? depthOf(chips, at.container) + 1 : 0;
}

export function containsChip(chip: Chip, uid: string): boolean {
  return chip.uid === uid || (chip.body ?? []).some((c) => containsChip(c, uid));
}

function updateContainer(chips: Chip[], container: string, fn: (list: Chip[]) => Chip[]): Chip[] {
  if (container === MAIN) return fn(chips);
  return chips.map((c) =>
    c.uid === container
      ? { ...c, body: fn(c.body ?? []) }
      : c.body
        ? { ...c, body: updateContainer(c.body, container, fn) }
        : c,
  );
}

export function insertChip(chips: Chip[], container: string, index: number, chip: Chip): Chip[] {
  return updateContainer(chips, container, (list) => {
    const next = [...list];
    next.splice(Math.max(0, Math.min(index, next.length)), 0, chip);
    return next;
  });
}

export function removeChip(chips: Chip[], uid: string): Chip[] {
  return chips
    .filter((c) => c.uid !== uid)
    .map((c) => (c.body ? { ...c, body: removeChip(c.body, uid) } : c));
}

/** Moves a chip to a container/index. Refuses to move a repeat inside itself. */
export function moveChip(chips: Chip[], uid: string, container: string, index: number): Chip[] {
  const chip = findChip(chips, uid);
  if (!chip) return chips;
  if (container !== MAIN && containsChip(chip, container)) return chips;
  const from = locate(chips, uid);
  let target = index;
  if (from && from.container === container && from.index < index) target -= 1;
  return insertChip(removeChip(chips, uid), container, target, chip);
}

export function setTimes(chips: Chip[], uid: string, times: number): Chip[] {
  return chips.map((c) =>
    c.uid === uid ? { ...c, times } : c.body ? { ...c, body: setTimes(c.body, uid, times) } : c,
  );
}

export function nextTimes(times: number): number {
  return times >= REPEAT_MAX ? REPEAT_MIN : times + 1;
}

/* ------------------------------------------------------------------ */
/* Hints and limits                                                    */
/* ------------------------------------------------------------------ */

function toSpecs(chips: readonly Chip[]): ChipSpec[] {
  return chips.map((c) =>
    c.command === "repeat"
      ? { command: c.command, times: c.times, body: toSpecs(c.body ?? []) }
      : { command: c.command },
  );
}

/** Next command the child needs, comparing the program with the solution in reading order. */
export function nextNeededCommand(
  chips: readonly Chip[],
  solution: Program,
): AvailableCommandId | undefined {
  const target = flattenCommands(programToSpecs(solution));
  const current = flattenCommands(toSpecs(chips));
  const index = target.findIndex((command, i) => current[i] !== command);
  return index >= 0 ? target[index] : undefined;
}

/** First step of the solution, as a chip spec (a repeat comes with its count but empty). */
export function firstStep(solution: Program): ChipSpec | undefined {
  const first = programToSpecs(solution)[0];
  return first ? { command: first.command, times: first.times, body: [] } : undefined;
}

/** Max chips allowed in a level: some room to experiment beyond the 2-star budget. */
export function maxChipsFor(stars: { two: number }): number {
  return Math.max(stars.two + 4, 6);
}
