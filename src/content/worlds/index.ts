import type { Level } from "@/core/level";
import { pradera } from "./w1-pradera";

export interface WorldDef {
  id: string;
  order: number;
  name: string;
  levels: Level[];
}

export const worlds: WorldDef[] = [{ id: "w1", order: 1, name: "La Pradera", levels: pradera }];

export const allLevels: Level[] = worlds.flatMap((world) => world.levels);

export function findLevel(id: string): Level | undefined {
  return allLevels.find((level) => level.id === id);
}
