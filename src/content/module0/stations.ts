import type { Station } from "@/core/activities/types";
import { s1Activities } from "./activities/s1-orden";
import { s2Activities } from "./activities/s2-secuencia";
import { s3Activities } from "./activities/s3-patron";
import { s4Activities } from "./activities/s4-cruce";
import { s5Activities } from "./activities/s5-palanca";
import { s6Activities } from "./activities/s6-arreglo";
import { s7Activities } from "./activities/s7-receta";
import { s8Activities } from "./activities/s8-cofre";
import { finalActivities } from "./activities/s9-final";

/**
 * Module 0 "Terraformación": 8 stations + grand finale (docs/02-CURRICULUM.md).
 * Completing a station unlocks its island stage (1–9).
 */
export const stations: Station[] = [
  {
    id: "s1",
    order: 1,
    name: "La Orden",
    concept: "instruction",
    conceptPhrase: "Hago exactamente lo que me dices, ¡ni más ni menos!",
    islandStage: 1,
    intro: "Esta es la estación de La Orden. ¡Vamos a darme órdenes!",
    activities: s1Activities,
    unpluggedTip:
      "Jueguen a “papá robot”: el niño da órdenes exactas (“da dos pasos”, “levanta un brazo”) y tú las cumples al pie de la letra, aunque sean graciosas.",
  },
  {
    id: "s2",
    order: 2,
    name: "El Orden",
    concept: "sequence",
    conceptPhrase: "Primero esto, después esto otro.",
    islandStage: 2,
    intro: "Esta es la estación de El Orden. ¡Aquí el orden importa!",
    activities: s2Activities,
    unpluggedTip:
      "Saquen fotos de la rutina de la mañana (levantarse, vestirse, desayunar) y pídele que las ordene.",
  },
  {
    id: "s3",
    order: 3,
    name: "El Patrón",
    concept: "pattern",
    conceptPhrase: "Si se repite, lo digo una vez y cuántas veces.",
    islandStage: 3,
    intro: "Esta es la estación de El Patrón. ¡Busquemos lo que se repite!",
    activities: s3Activities,
    unpluggedTip:
      "Hagan patrones con legos de colores o con palmas y pisotones, y que el niño los continúe.",
  },
  {
    id: "s4",
    order: 4,
    name: "El Cruce",
    concept: "condition",
    conceptPhrase: "Si pasa esto, hago esto; si no, hago lo otro.",
    islandStage: 4,
    intro: "Esta es la estación de El Cruce. ¡Hay que tomar decisiones!",
    activities: s4Activities,
    unpluggedTip:
      "En la calle, jueguen a “si está rojo, nos detenemos; si está verde, cruzamos”, y que él dé la instrucción.",
  },
  {
    id: "s5",
    order: 5,
    name: "La Palanca",
    concept: "event",
    conceptPhrase: "Cuando pase esto, ¡yo reacciono!",
    islandStage: 5,
    intro: "Esta es la estación de La Palanca. ¡Descubre qué hace cada cosa!",
    activities: s5Activities,
    unpluggedTip:
      "Recorran los interruptores de la casa: ¿qué enciende cada uno? Que adivine antes de tocar.",
  },
  {
    id: "s6",
    order: 6,
    name: "El Arreglo",
    concept: "debug",
    conceptPhrase: "Si algo sale mal, busco el paso equivocado y lo arreglo.",
    islandStage: 6,
    intro: "Esta es la estación de El Arreglo. ¡Vamos a cazar errores!",
    activities: s6Activities,
    unpluggedTip:
      "Lee una receta simple con un paso equivocado a propósito (“poner el queso en el refrigerador”) y que lo encuentre.",
  },
  {
    id: "s7",
    order: 7,
    name: "La Receta",
    concept: "decomposition",
    conceptPhrase: "Algo grande se hace en partes, y a cada parte le pongo un nombre.",
    islandStage: 7,
    intro: "Esta es la estación de La Receta. ¡Construyamos cosas por partes!",
    activities: s7Activities,
    unpluggedTip:
      "Construyan una torre de legos por partes (base, cuerpo, techo) y pónganle nombre a cada parte.",
  },
  {
    id: "s8",
    order: 8,
    name: "El Cofre",
    concept: "data",
    conceptPhrase: "Guardo cosas en cajitas con nombre, y puedo mirar y cambiar lo que hay.",
    islandStage: 8,
    intro: "Esta es la estación de El Cofre. ¡Vamos a guardar y contar!",
    activities: s8Activities,
    unpluggedTip:
      "Usen cajas con una etiqueta dibujada para ordenar juguetes, y pregúntale cuántos hay en cada una.",
  },
  {
    id: "final",
    order: 9,
    name: "Gran Terraformación",
    concept: "review",
    conceptPhrase: "¡Ya conozco todas las ideas para darle órdenes al mundo!",
    islandStage: 9,
    intro: "¡La Gran Terraformación! Usa todo lo que aprendiste para abrir el portal.",
    activities: finalActivities,
    unpluggedTip:
      "Pídele que te explique con sus palabras alguna de las frases del Libro de Cubi, con un ejemplo de la casa.",
  },
];

export const FINAL_STATION_ID = "final";

export function findStation(id: string): Station | undefined {
  return stations.find((s) => s.id === id);
}

/** Stations whose concept phrase goes in "El Libro de Cubi" (the 8 regular stations). */
export const bookStations = stations.filter((s) => s.id !== FINAL_STATION_ID);
