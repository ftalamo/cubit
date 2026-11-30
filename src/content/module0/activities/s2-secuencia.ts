import type { Activity } from "@/core/activities/types";
import { card } from "./helpers";

/** Station 0.2 "El Orden" — sequence: the order matters. */
export const s2Activities: Activity[] = [
  {
    id: "s2-a1",
    stationId: "s2",
    type: "order-cards",
    payload: { cards: [card("seed"), card("water-can"), card("dig"), card("cover")] },
    answer: ["dig", "seed", "cover", "water-can"],
    narration: {
      intro: "¡Vamos a plantar un árbol! Toca las tarjetas en orden: ¿qué se hace primero?",
      retry: "¡Ja, ja! En ese orden no crece nada. Probemos otra vez.",
      reveal: "Mira el orden que brilla: primero cavar, después la semilla, tapar y regar.",
      success: "¡Creció un árbol! Primero esto, después esto otro.",
    },
  },
  {
    id: "s2-a2",
    stationId: "s2",
    type: "order-cards",
    payload: { cards: [card("shoes"), card("play"), card("socks")] },
    answer: ["socks", "shoes", "play"],
    narration: {
      intro: "Me quiero vestir para salir a jugar. ¿En qué orden lo hago?",
      retry: "¡Uy! ¿Calcetines encima de los zapatos? Así no se puede. Otra vez.",
      reveal: "El orden que brilla es: calcetines, zapatos y a jugar.",
      success: "¡Listo para jugar! El orden importa.",
    },
  },
  {
    id: "s2-a3",
    stationId: "s2",
    type: "order-cards",
    payload: { cards: [card("eat"), card("cheese"), card("bread")] },
    answer: ["bread", "cheese", "eat"],
    narration: {
      intro: "Tengo hambre. Ayúdame a hacer un sándwich en el orden correcto.",
      retry: "¡Me comí el aire! Falta algo antes. Probemos de nuevo.",
      reveal: "Sigue el orden que brilla: pan, queso, ¡y a comer!",
      success: "¡Ñam! El sándwich quedó perfecto.",
    },
  },
];
