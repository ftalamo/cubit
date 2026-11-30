import type { Activity } from "@/core/activities/types";
import { card } from "./helpers";

/** Station 0.5 "La Palanca" — events: cause and effect. */
export const s5Activities: Activity[] = [
  {
    id: "s5-a1",
    stationId: "s5",
    type: "cause-effect",
    payload: {
      levers: [
        { id: "red", color: "red", effect: "windmill" },
        { id: "blue", color: "blue", effect: "lamp" },
        { id: "yellow", color: "yellow", effect: "bell" },
      ],
      ask: "lamp",
    },
    answer: "blue",
    narration: {
      intro: "Toca las palancas y mira qué pasa con cada una. Después te pregunto algo.",
      retry: "Esa palanca hace otra cosa. Pruébalas de nuevo.",
      reveal: "La palanca que brilla es la que enciende la luz.",
      success: "¡Se encendió la luz! Cuando pasa esto, yo reacciono.",
    },
  },
  {
    id: "s5-a2",
    stationId: "s5",
    type: "cause-effect",
    payload: {
      levers: [
        { id: "green", color: "green", effect: "fountain" },
        { id: "yellow", color: "yellow", effect: "music" },
      ],
      ask: "music",
    },
    answer: "yellow",
    narration: {
      intro: "Otras palancas. Descubre qué hace cada una.",
      retry: "Esa palanca no pone música. ¡Sigue explorando!",
      reveal: "La palanca que brilla pone la música.",
      success: "¡A bailar! Encontraste la palanca de la música.",
    },
  },
  {
    id: "s5-a3",
    stationId: "s5",
    type: "match-pairs",
    payload: {
      whens: [card("alarm"), card("night"), card("when-rain")],
      thens: [card("open-umbrella"), card("wake-up"), card("light-on")],
    },
    answer: { alarm: "wake-up", night: "light-on", "when-rain": "open-umbrella" },
    narration: {
      intro: "Une cada cuando con su entonces. Toca uno de la izquierda y luego su pareja.",
      retry: "Esa pareja no calza. ¡Prueba otra!",
      reveal: "Las tarjetas que brillan son pareja.",
      success: "¡Todas las parejas unidas! Cuando pase esto, ¡yo reacciono!",
    },
  },
];
