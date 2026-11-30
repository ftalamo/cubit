import type { Level } from "@/core/level";
import { stations } from "@/content/module0/stations";
import type { AvailableCommandId } from "@/content/commands";
import { pradera } from "./w1-pradera";
import { bosque } from "./w2-bosque";

export interface WorldDef {
  id: string;
  order: number;
  name: string;
  /** Spoken when the world map opens. */
  intro: string;
  /** Command introduced in this world (the first level's tutorial hand points at it). */
  newCommand: AvailableCommandId;
  levels: Level[];
}

export const worlds: WorldDef[] = [
  {
    id: "w1",
    order: 1,
    name: "La Pradera",
    intro:
      "¡Bienvenido a La Pradera! Aquí me vas a dar órdenes con fichas. ¿Te acuerdas? Primero esto, después esto otro.",
    newCommand: "move",
    levels: pradera,
  },
  {
    id: "w2",
    order: 2,
    name: "El Bosque",
    intro:
      "¡Llegamos al Bosque! Aquí aprenderás a repetir. ¿Te acuerdas? Si se repite, lo digo una vez y cuántas veces.",
    newCommand: "repeat",
    levels: bosque,
  },
];

export const allLevels: Level[] = worlds.flatMap((world) => world.levels);

export function findLevel(id: string): Level | undefined {
  return allLevels.find((level) => level.id === id);
}

export function findWorld(id: string): WorldDef | undefined {
  return worlds.find((w) => w.id === id);
}

export function nextWorld(id: string): WorldDef | undefined {
  const world = findWorld(id);
  return world ? worlds.find((w) => w.order === world.order + 1) : undefined;
}

export function previousWorld(id: string): WorldDef | undefined {
  const world = findWorld(id);
  return world ? worlds.find((w) => w.order === world.order - 1) : undefined;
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
