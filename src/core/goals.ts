import { walkProgram, type Program } from "./ast";
import { execute, type RunOptions, type RunResult } from "./interpreter";
import type { Goal, Level } from "./level";
import { createWorld, tileAt, tileForBlock, type WorldState } from "./world";

export interface GoalStatus {
  goal: Goal;
  met: boolean;
}

export function isGoalMet(goal: Goal, world: WorldState): boolean {
  switch (goal.type) {
    case "reach":
      return world.cubi.x === goal.x && world.cubi.y === goal.y;
    case "collect":
      return world.inventory[goal.item] >= goal.count;
    case "build":
      return tileAt(world, goal) === tileForBlock(goal.block);
  }
}

export function evaluateGoals(goals: readonly Goal[], world: WorldState): GoalStatus[] {
  return goals.map((goal) => ({ goal, met: isGoalMet(goal, world) }));
}

/** Number of blocks (statements) in a program, nested ones and function bodies included. */
export function countBlocks(prog: Program): number {
  let count = 0;
  walkProgram(prog, () => {
    count += 1;
  });
  return count;
}

export type Stars = 0 | 1 | 2 | 3;

export function starsFor(level: Pick<Level, "stars">, success: boolean, blocks: number): Stars {
  if (!success) return 0;
  if (blocks <= level.stars.three) return 3;
  if (blocks <= level.stars.two) return 2;
  return 1;
}

export interface LevelOutcome {
  /** The program ran without errors and every goal is met. */
  success: boolean;
  result: RunResult;
  goals: GoalStatus[];
  blocks: number;
  stars: Stars;
}

/** Runs a program on a level and grades it. */
export function playLevel(level: Level, prog: Program, options?: RunOptions): LevelOutcome {
  const { result } = execute(prog, createWorld(level), {
    ...options,
    stopWhen: (world) => level.goals.every((goal) => isGoalMet(goal, world)),
  });
  const goals = evaluateGoals(level.goals, result.world);
  const success = result.status === "completed" && goals.every((g) => g.met);
  const blocks = countBlocks(prog);
  return { success, result, goals, blocks, stars: starsFor(level, success, blocks) };
}
