import type { Activity } from "@/core/activities/types";

/** Station 0.8 "El Cofre" — data: labeled boxes and counters. */
export const s8Activities: Activity[] = [
  {
    id: "s8-a1",
    stationId: "s8",
    type: "label-boxes",
    payload: {
      boxes: [
        { id: "box-red", color: "red" },
        { id: "box-blue", color: "blue" },
      ],
      gems: [
        { id: "g1", color: "red" },
        { id: "g2", color: "blue" },
        { id: "g3", color: "red" },
        { id: "g4", color: "red" },
      ],
      askBox: "box-red",
      choices: [2, 3, 4],
    },
    answer: {
      placement: { g1: "box-red", g2: "box-blue", g3: "box-red", g4: "box-red" },
      count: 3,
    },
    narration: {
      intro: "Guarda cada gema en la caja de su color. Toca una gema y después su caja.",
      retry: "Mmm, algo no calza. Revisa las cajas y cuenta otra vez.",
      reveal: "Lo que brilla te muestra dónde va cada gema y cuántas hay.",
      success: "¡Bien guardadas! Hay tres gemas en la caja roja.",
    },
  },
  {
    id: "s8-a2",
    stationId: "s8",
    type: "label-boxes",
    payload: {
      boxes: [
        { id: "box-green", color: "green" },
        { id: "box-yellow", color: "yellow" },
      ],
      gems: [
        { id: "g1", color: "yellow" },
        { id: "g2", color: "green" },
        { id: "g3", color: "yellow" },
        { id: "g4", color: "green" },
        { id: "g5", color: "yellow" },
      ],
      askBox: "box-green",
      choices: [1, 2, 3],
    },
    answer: {
      placement: {
        g1: "box-yellow",
        g2: "box-green",
        g3: "box-yellow",
        g4: "box-green",
        g5: "box-yellow",
      },
      count: 2,
    },
    narration: {
      intro: "Más gemas para guardar. Después te pregunto cuántas hay en una caja.",
      retry: "Algo no calza. Revisa las cajas y vuelve a contar.",
      reveal: "Lo que brilla te muestra dónde va cada gema y cuántas hay.",
      success: "¡Exacto! Dos gemas en la caja verde.",
    },
  },
  {
    id: "s8-a3",
    stationId: "s8",
    type: "counter",
    payload: { events: ["apple", "rock", "apple", "apple", "rock"], counted: "apple" },
    answer: 3,
    narration: {
      intro: "Voy a recoger cosas. Toca el más uno cada vez que recoja una manzana.",
      retry: "El contador no quedó bien. Miremos otra vez.",
      reveal: "Toca el más uno cuando brille, solo con las manzanas.",
      success:
        "¡Tres manzanas! Guardo cosas en cajitas con nombre, y puedo mirar y cambiar lo que hay.",
    },
  },
];
