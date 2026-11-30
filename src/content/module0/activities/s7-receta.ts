import type { Activity } from "@/core/activities/types";
import { card } from "./helpers";

/** Station 0.7 "La Receta" — decomposition and abstraction (named recipes). */
export const s7Activities: Activity[] = [
  {
    id: "s7-a1",
    stationId: "s7",
    type: "build-parts",
    payload: { parts: [card("roof"), card("floor"), card("walls")], result: "house" },
    answer: ["floor", "walls", "roof"],
    narration: {
      intro: "Construyamos una casa por partes. ¿Qué parte va primero?",
      retry: "¡Se derrumbó! Una casa se arma desde abajo. Otra vez.",
      reveal: "Sigue las partes que brillan: piso, paredes y techo.",
      success: "¡Una casa completa, hecha por partes!",
    },
  },
  {
    id: "s7-a2",
    stationId: "s7",
    type: "build-parts",
    payload: { parts: [card("wagon"), card("rails"), card("engine")], result: "train" },
    answer: ["rails", "engine", "wagon"],
    narration: {
      intro: "Ahora armemos un tren. ¿Qué se pone primero?",
      retry: "¡Chuchuchú! Así el tren no avanza. Prueba otro orden.",
      reveal: "Sigue lo que brilla: las vías, la locomotora y el vagón.",
      success: "¡El tren está listo para partir!",
    },
  },
  {
    id: "s7-a3",
    stationId: "s7",
    type: "name-a-recipe",
    payload: {
      steps: [card("dig"), card("nap"), card("seed"), card("cover"), card("water-can")],
      spots: 2,
      result: "tree",
    },
    answer: { steps: ["dig", "seed", "cover", "water-can"], uses: 2 },
    narration: {
      intro:
        "Guardemos la receta de plantar en un botón mágico. Toca los pasos en orden para guardarlos.",
      retry: "Esa receta no sirve para plantar. Probemos otra vez.",
      reveal: "Toca los pasos que brillan, y después el botón mágico una vez por cada hoyo.",
      success:
        "¡Dos árboles con un solo botón! Algo grande se hace en partes, y a cada parte le pongo un nombre.",
    },
  },
];
