import { walkProgram, type Program, type Stmt } from "./ast";

/** Ids of toolbox commands. Each statement maps to exactly one command. */
export type CommandId =
  | "move"
  | "turnLeft"
  | "turnRight"
  | "collect"
  | "mine"
  | "place"
  | "repeat"
  | "if"
  | "while"
  | "call"
  | "setVar"
  | "incVar";

export function commandIdOf(stmt: Stmt): CommandId {
  if (stmt.kind === "turn") return stmt.dir === "left" ? "turnLeft" : "turnRight";
  return stmt.kind;
}

/** Distinct commands used anywhere in a program. */
export function commandsUsed(prog: Program): Set<CommandId> {
  const used = new Set<CommandId>();
  walkProgram(prog, (stmt) => used.add(commandIdOf(stmt)));
  return used;
}
