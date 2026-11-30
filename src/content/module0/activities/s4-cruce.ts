import type { Activity } from "@/core/activities/types";
import { card } from "./helpers";

/** Station 0.4 "El Cruce" — conditions and decisions. */
export const s4Activities: Activity[] = [
  {
    id: "s4-a1",
    stationId: "s4",
    type: "sort-by-rule",
    payload: {
      groups: [card("boat"), card("walk")],
      items: [card("water", "w1"), card("grass", "g1"), card("water", "w2"), card("sand", "a1")],
    },
    answer: { w1: "boat", g1: "walk", w2: "boat", a1: "walk" },
    narration: {
      intro: "Si es agua, cruzo en bote. Si no, camino. ¿Cómo cruzo cada bloque?",
      retry: "¡Ups! Por ahí me mojaría o el bote no avanzaría. Prueba otra vez.",
      reveal: "El grupo que brilla es el correcto para ese bloque.",
      success: "¡Crucé todo sin mojarme!",
    },
  },
  {
    id: "s4-a2",
    stationId: "s4",
    type: "if-else-choice",
    payload: {
      options: [card("stop"), card("go")],
      rounds: [card("red-light", "r1"), card("green-light", "r2"), card("red-light", "r3")],
    },
    answer: ["stop", "go", "stop"],
    narration: {
      intro: "Mira el semáforo. Si está en rojo, me detengo. Si no, avanzo. ¿Qué hago?",
      retry: "¡Cuidado! Mira bien el color del semáforo.",
      reveal: "La acción que brilla es la correcta para ese color.",
      success: "¡Crucé con mucho cuidado!",
    },
  },
  {
    id: "s4-a3",
    stationId: "s4",
    type: "if-else-choice",
    payload: {
      options: [card("umbrella"), card("cap")],
      rounds: [card("rain", "r1"), card("sun", "r2")],
    },
    answer: ["umbrella", "cap"],
    narration: {
      intro: "Si llueve, llevo paraguas. Si hay sol, me pongo gorro. ¿Qué llevo hoy?",
      retry: "Mmm, con eso me voy a mojar o a quemar. Mira el cielo otra vez.",
      reveal: "Lo que brilla es lo que necesito con ese clima.",
      success: "¡Perfecto! Si pasa esto, hago esto; si no, hago lo otro.",
    },
  },
];
