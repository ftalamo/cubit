import type { Activity } from "@/core/activities/types";
import { card } from "@/content/module0/activities/helpers";

/**
 * One minigame per world (docs/02-CURRICULUM.md): reinforces the world's concept without
 * programming, reusing Module 0 activity types.
 */
export interface Minigame {
  id: string;
  worldId: string;
  name: string;
  intro: string;
  activities: Activity[];
}

const narration = (intro: string, success: string) => ({
  intro,
  retry: "¡Casi! Miremos otra vez.",
  reveal: "Lo que brilla es lo correcto. ¡Inténtalo!",
  success,
});

export const minigames: Minigame[] = [
  {
    id: "receta",
    worldId: "w1",
    name: "Receta",
    intro: "¡Minijuego Receta! Ordena los dibujos: ¿qué pasa primero?",
    activities: [
      {
        id: "receta-a1",
        stationId: "receta",
        type: "order-cards",
        payload: { cards: [card("rain"), card("rainbow"), card("cloud")] },
        answer: ["cloud", "rain", "rainbow"],
        narration: narration(
          "¿Cómo aparece un arcoíris? Ordena los dibujos.",
          "¡Nubes, lluvia y arcoíris!",
        ),
      },
      {
        id: "receta-a2",
        stationId: "receta",
        type: "order-cards",
        payload: { cards: [card("plate"), card("egg"), card("fry")] },
        answer: ["egg", "fry", "plate"],
        narration: narration("Hagamos un huevo frito. ¿En qué orden?", "¡Un huevo frito perfecto!"),
      },
      {
        id: "receta-a3",
        stationId: "receta",
        type: "order-cards",
        payload: { cards: [card("rinse"), card("toothpaste"), card("brushing")] },
        answer: ["toothpaste", "brushing", "rinse"],
        narration: narration(
          "Hora de lavarse los dientes. ¿Qué va primero?",
          "¡Dientes limpiecitos!",
        ),
      },
    ],
  },
  {
    id: "patrones",
    worldId: "w2",
    name: "Patrones",
    intro: "¡Minijuego Patrones! Encuentra lo que se repite.",
    activities: [
      {
        id: "patrones-a1",
        stationId: "patrones",
        type: "pattern-complete",
        payload: {
          row: ["grass", "grass", "stone", "grass", "grass", null],
          options: ["grass", "stone", "water"],
        },
        answer: ["stone"],
        narration: narration(
          "Pasto, pasto, piedra… ¿Qué bloque sigue?",
          "¡Exacto! El patrón se repite.",
        ),
      },
      {
        id: "patrones-a2",
        stationId: "patrones",
        type: "pattern-complete",
        payload: {
          row: ["tulip", "sunflower", "sunflower", "tulip", "sunflower", null],
          options: ["tulip", "sunflower", "apple"],
        },
        answer: ["sunflower"],
        narration: narration(
          "Mira las flores. ¿Cuál falta al final?",
          "¡Muy bien! Tulipán, girasol, girasol.",
        ),
      },
      {
        id: "patrones-a3",
        stationId: "patrones",
        type: "pattern-sound",
        payload: { sounds: ["clap", "bell"], rhythm: ["bell", "clap", "bell", "clap"] },
        answer: ["bell", "clap", "bell", "clap"],
        narration: narration("Escucha el ritmo y repítelo.", "¡Qué buen oído!"),
      },
      {
        id: "patrones-a4",
        stationId: "patrones",
        type: "count-repeat",
        payload: {
          row: [
            "apple",
            "banana",
            "grapes",
            "apple",
            "banana",
            "grapes",
            "apple",
            "banana",
            "grapes",
          ],
          unit: ["apple", "banana", "grapes"],
          choices: [2, 3, 4],
        },
        answer: 3,
        narration: narration(
          "Manzana, plátano y uvas. ¿Cuántas veces se repite el grupo?",
          "¡Tres veces! Repetir tres veces.",
        ),
      },
    ],
  },
  {
    id: "que-fallo",
    worldId: "w3",
    name: "¿Qué falló?",
    intro: "¡Minijuego ¿Qué falló? Mira cada plan y encuentra el paso equivocado.",
    activities: [
      {
        id: "que-fallo-a1",
        stationId: "que-fallo",
        type: "find-the-bug",
        payload: {
          steps: [card("mine-rock"), card("fall-asleep"), card("walk-ahead"), card("take-gem")],
          outcome: "asleep",
        },
        answer: "fall-asleep",
        narration: narration(
          "Quería llegar a la gema, pero algo salió mal. ¿Qué paso sobra?",
          "¡Claro! No era hora de dormir.",
        ),
      },
      {
        id: "que-fallo-a2",
        stationId: "que-fallo",
        type: "find-the-bug",
        payload: {
          steps: [card("plank"), card("jump-water"), card("walk-ahead")],
          outcome: "splash",
        },
        answer: "jump-water",
        narration: narration(
          "Quería cruzar el río sin mojarme. ¿Qué paso está mal?",
          "¡Exacto! Saltar al agua me mojó.",
        ),
      },
      {
        id: "que-fallo-a3",
        stationId: "que-fallo",
        type: "find-the-bug",
        payload: { steps: [card("toothpaste"), card("rock"), card("rinse")], outcome: "yuck" },
        answer: "rock",
        narration: narration(
          "Me lavé los dientes, pero quedó raro. ¿Qué paso está equivocado?",
          "¡Era la piedra! Así no se lavan los dientes.",
        ),
      },
    ],
  },
];

export function findMinigame(id: string): Minigame | undefined {
  return minigames.find((m) => m.id === id);
}

export function minigameOf(worldId: string): Minigame | undefined {
  return minigames.find((m) => m.worldId === worldId);
}

/** Id used to store a minigame's completion next to level results. */
export const minigameRecordId = (id: string) => `mg-${id}`;
