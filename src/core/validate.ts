import { walkProgram, type Program } from "./ast";
import { playLevel } from "./goals";
import type { Level } from "./level";
import { commandsUsed } from "./toolbox";
import { createWorld, inBounds, validateWorldSpec } from "./world";

function duplicateIds(prog: Program): string[] {
  const seen = new Set<string>();
  const dups: string[] = [];
  walkProgram(prog, (stmt) => {
    if (seen.has(stmt.id)) dups.push(stmt.id);
    seen.add(stmt.id);
  });
  return dups;
}

/**
 * Checks that a level is well-formed and solvable with its reference solution.
 * Returns a list of human-readable problems (empty = valid).
 */
export function validateLevel(level: Level): string[] {
  const problems = validateWorldSpec(level);
  if (problems.length > 0) return problems;

  const world = createWorld(level);
  for (const goal of level.goals) {
    if (goal.type !== "collect" && !inBounds(world, goal)) {
      problems.push(`goal ${goal.type} at ${goal.x},${goal.y} is outside the grid`);
    }
    if (goal.type === "collect") {
      const available = world.items.filter((item) => item.type === goal.item).length;
      if (available < goal.count) {
        problems.push(`goal needs ${goal.count} ${goal.item} but only ${available} on the map`);
      }
    }
  }
  if (level.goals.length === 0) problems.push("level has no goals");
  if (level.toolbox.length === 0) problems.push("toolbox is empty");
  if (level.toolbox.length > 6) problems.push("toolbox has more than 6 commands");
  if (level.stars.two < level.stars.three) problems.push("stars.two must be ≥ stars.three");

  for (const [key, text] of Object.entries(level.narration)) {
    if (text.trim().length === 0) problems.push(`narration.${key} is empty`);
  }

  const toolbox = new Set(level.toolbox);
  const checkProgram = (label: string, prog: Program) => {
    for (const id of duplicateIds(prog)) problems.push(`${label} has duplicate statement id ${id}`);
    for (const command of commandsUsed(prog)) {
      if (!toolbox.has(command)) problems.push(`${label} uses "${command}", not in the toolbox`);
    }
  };

  checkProgram("solution", level.solution);
  const outcome = playLevel(level, level.solution);
  if (!outcome.success) {
    const reason = outcome.result.error ?? "goals not met";
    problems.push(`solution does not solve the level (${reason})`);
  } else if (outcome.blocks > level.stars.three) {
    problems.push(
      `solution uses ${outcome.blocks} blocks, more than stars.three (${level.stars.three})`,
    );
  }

  if (level.starterProgram) {
    checkProgram("starterProgram", level.starterProgram);
    if (playLevel(level, level.starterProgram).success) {
      problems.push("starterProgram already solves the level (it should contain a bug)");
    }
  }
  return problems;
}
