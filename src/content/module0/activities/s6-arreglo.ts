import type { Activity } from "@/core/activities/types";
import { card } from "./helpers";

/** Station 0.6 "El Arreglo" — debugging. */
export const s6Activities: Activity[] = [
  {
    id: "s6-a1",
    stationId: "s6",
    type: "find-the-bug",
    payload: {
      steps: [card("bread"), card("shoe-in-sandwich"), card("eat")],
      outcome: "yuck",
    },
    answer: "shoe-in-sandwich",
    narration: {
      intro: "Hice un sándwich, pero algo salió mal. Mira la receta y toca el paso equivocado.",
      retry: "Ese paso está bien. Busca el que no tiene sentido.",
      reveal: "El paso que brilla es el error. ¡Tócalo!",
      success: "¡Era el zapato! Encontraste el error.",
    },
  },
  {
    id: "s6-a2",
    stationId: "s6",
    type: "find-the-bug",
    payload: {
      steps: [card("dig"), card("rock"), card("cover"), card("water-can")],
      outcome: "no-tree",
    },
    answer: "rock",
    narration: {
      intro: "Planté un árbol, pero no creció. ¿Qué paso está equivocado?",
      retry: "Ese paso está bien. Mira cada tarjeta con calma.",
      reveal: "El paso que brilla es el que falló.",
      success: "¡Claro! Puse una piedra en vez de una semilla.",
    },
  },
  {
    id: "s6-a3",
    stationId: "s6",
    type: "fix-sequence",
    payload: {
      steps: [card("socks"), card("icecream"), card("play")],
      options: [card("shoes"), card("bed")],
    },
    answer: { stepId: "icecream", optionId: "shoes" },
    narration: {
      intro:
        "Este plan para salir a jugar tiene un error. Toca el paso malo y cámbialo por uno bueno.",
      retry: "Todavía no queda bien. Busca el paso que no tiene sentido.",
      reveal: "Toca el paso que brilla y cámbialo por la tarjeta que brilla abajo.",
      success: "¡Arreglado! Si algo sale mal, busco el paso equivocado y lo arreglo.",
    },
  },
];
