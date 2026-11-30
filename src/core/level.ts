import type { BlockType, Program } from "./ast";
import type { CommandId } from "./toolbox";
import type { CubiState, GridSpec, Item, ItemType } from "./world";

export type Concept =
  "sequence" | "loop" | "debug" | "conditional" | "function" | "variable" | "while" | "class";

export type Goal =
  | { type: "reach"; x: number; y: number }
  | { type: "collect"; item: ItemType; count: number }
  | { type: "build"; x: number; y: number; block: Exclude<BlockType, "gem" | "apple"> };

export interface LevelNarration {
  intro: string;
  hint1: string;
  hint2: string;
  hint3: string;
  success: string;
}

export interface Level {
  id: string;
  worldId: string;
  order: number;
  isChallenge?: boolean;
  concept: Concept;
  grid: GridSpec;
  cubi: CubiState;
  items?: Item[];
  goals: Goal[];
  toolbox: CommandId[];
  /** Pre-built program for "fix the bug" levels. */
  starterProgram?: Program;
  /** Max blocks for 2 and 3 stars. */
  stars: { two: number; three: number };
  narration: LevelNarration;
  /** Reference solution (mandatory): validated automatically. */
  solution: Program;
}
