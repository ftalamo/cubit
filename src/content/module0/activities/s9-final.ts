import type { Activity } from "@/core/activities/types";
import { card } from "./helpers";

/** Grand finale "Gran Terraformación": a 5-step adventure mixing every idea. */
export const finalActivities: Activity[] = [
  {
    id: "final-a1",
    stationId: "final",
    type: "tap-command",
    payload: {
      commands: [card("wave"), card("jump"), card("spin")],
      prompts: [
        { say: "Para abrir el portal, primero pídeme que salude.", commandId: "wave" },
        { say: "Ahora pídeme que salte.", commandId: "jump" },
      ],
    },
    answer: ["wave", "jump"],
    narration: {
      intro: "¡La gran aventura final! Paso uno: dame las órdenes exactas.",
      retry: "Hice lo que me dijiste, ¡pero no era eso! Otra vez.",
      reveal: "La orden que brilla es la que te pedí.",
      success: "¡Orden cumplida!",
    },
  },
  {
    id: "final-a2",
    stationId: "final",
    type: "order-cards",
    payload: { cards: [card("cover"), card("dig"), card("water-can"), card("seed")] },
    answer: ["dig", "seed", "cover", "water-can"],
    narration: {
      intro: "Paso dos: plantemos el último árbol de la isla, en orden.",
      retry: "Ese orden no funciona. ¿Qué va primero?",
      reveal: "Sigue el orden que brilla.",
      success: "¡Primero esto, después esto otro!",
    },
  },
  {
    id: "final-a3",
    stationId: "final",
    type: "pattern-complete",
    payload: { row: ["sand", "water", "sand", "water", null], options: ["water", "sand", "grass"] },
    answer: ["sand"],
    narration: {
      intro: "Paso tres: completa el camino del portal.",
      retry: "Ese bloque no sigue el patrón.",
      reveal: "El bloque que brilla sigue el patrón.",
      success: "¡El patrón está completo!",
    },
  },
  {
    id: "final-a4",
    stationId: "final",
    type: "if-else-choice",
    payload: {
      options: [card("boat"), card("walk")],
      rounds: [card("water", "r1"), card("grass", "r2")],
    },
    answer: ["boat", "walk"],
    narration: {
      intro: "Paso cuatro: si es agua, voy en bote. Si no, camino.",
      retry: "¡Cuidado! Mira bien el bloque.",
      reveal: "Lo que brilla es lo correcto.",
      success: "¡Llegamos al portal!",
    },
  },
  {
    id: "final-a5",
    stationId: "final",
    type: "counter",
    payload: {
      events: ["gem-blue", "apple", "gem-blue", "gem-blue", "gem-blue"],
      counted: "gem-blue",
    },
    answer: 4,
    narration: {
      intro: "Último paso: el portal se abre con gemas azules. Toca el más uno por cada gema azul.",
      retry: "El contador no quedó bien. Contemos otra vez.",
      reveal: "Toca el más uno cuando brille.",
      success: "¡Cuatro gemas! ¡El portal se está abriendo!",
    },
  },
];
