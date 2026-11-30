import type { Program, Stmt } from "@/core/ast";
import { commandIdOf } from "@/core/toolbox";
import { isAvailableCommand, type AvailableCommandId } from "@/content/commands";

/** Minimal chip shape (the editor adds nothing else that matters for execution). */
export interface ChipLike {
  uid: string;
  command: AvailableCommandId;
}

/** Icon-mode program → AST. Chip uids become statement ids, so steps map back to chips. */
export function chipsToProgram(chips: readonly ChipLike[]): Program {
  const main = chips.map((chip): Stmt => {
    switch (chip.command) {
      case "move":
        return { kind: "move", id: chip.uid };
      case "turnLeft":
        return { kind: "turn", id: chip.uid, dir: "left" };
      case "turnRight":
        return { kind: "turn", id: chip.uid, dir: "right" };
      case "collect":
        return { kind: "collect", id: chip.uid };
    }
  });
  return { main, functions: {} };
}

/** Flat AST (World 1) → command ids, e.g. to load a level's starter program. */
export function programToCommands(prog: Program): AvailableCommandId[] {
  return prog.main.map(commandIdOf).filter(isAvailableCommand);
}

/**
 * Next command the child needs, compared with the reference solution: the first position
 * where the program differs (or the next step after a correct prefix).
 */
export function nextNeededCommand(
  chips: readonly ChipLike[],
  solution: Program,
): AvailableCommandId | undefined {
  const target = programToCommands(solution);
  const index = target.findIndex((command, i) => chips[i]?.command !== command);
  return index >= 0 ? target[index] : undefined;
}

/** Max chips allowed in a level: some room to experiment beyond the 2-star budget. */
export function maxChipsFor(stars: { two: number }): number {
  return Math.max(stars.two + 4, 6);
}
