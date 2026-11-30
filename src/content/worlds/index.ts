import type { Level } from "@/core/level";
import { stations } from "@/content/module0/stations";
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

export function findWorld(id: string): WorldDef | undefined {
  return worlds.find((w) => w.id === id);
}

/** The next level in the same world (by order), if any. */
export function nextLevel(id: string): Level | undefined {
  const level = findLevel(id);
  if (!level) return undefined;
  return findWorld(level.worldId)?.levels.find((l) => l.order === level.order + 1);
}

/**
 * Module 0 concept phrases reused as anchors when a concept shows up again
 * ("¿Te acuerdas? Primero esto, después esto otro.").
 */
const CONCEPT_STATION: Partial<Record<Level["concept"], string>> = {
  sequence: "s2",
  loop: "s3",
  conditional: "s4",
  debug: "s6",
  function: "s7",
  variable: "s8",
};

export function conceptReminder(concept: Level["concept"]): string | undefined {
  const station = stations.find((s) => s.id === CONCEPT_STATION[concept]);
  return station ? `¿Te acuerdas? ${station.conceptPhrase}` : undefined;
}
