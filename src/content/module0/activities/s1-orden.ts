import type { Activity } from "@/core/activities/types";
import { card } from "./helpers";

/** Station 0.1 "La Orden" — instruction: the machine does exactly what you say. */
export const s1Activities: Activity[] = [
  {
    id: "s1-a1",
    stationId: "s1",
    type: "tap-command",
    payload: {
      commands: [card("jump"), card("wave"), card("dance")],
      prompts: [
        { say: "Pídeme que salte.", commandId: "jump" },
        { say: "Ahora pídeme que salude.", commandId: "wave" },
        { say: "¡Y ahora pídeme que baile!", commandId: "dance" },
      ],
    },
    answer: ["jump", "wave", "dance"],
    narration: {
      intro: "¡Juguemos a Cubi dice! Toca la orden que te pido y yo la cumplo.",
      retry: "¡Hice exactamente lo que me dijiste! Pero no era lo que te pedí. Probemos otra vez.",
      reveal: "Mira la tarjeta que brilla: esa es la orden que te pedí.",
      success: "¡Lo hice todo tal cual me lo dijiste!",
    },
  },
  {
    id: "s1-a2",
    stationId: "s1",
    type: "tap-command",
    payload: {
      commands: [card("sleep"), card("spin"), card("jump")],
      prompts: [
        { say: "Pídeme que dé una vuelta.", commandId: "spin" },
        { say: "Ahora pídeme que me duerma.", commandId: "sleep" },
      ],
    },
    answer: ["spin", "sleep"],
    narration: {
      intro: "Otra vez: escucha bien lo que te pido y toca esa orden.",
      retry: "¡Ups! Hice otra cosa porque me diste otra orden. Escucha de nuevo.",
      reveal: "La tarjeta que brilla es la orden correcta. ¡Tócala!",
      success: "¡Zzz! Ni más ni menos de lo que me dijiste.",
    },
  },
  {
    id: "s1-a3",
    stationId: "s1",
    type: "choose-one",
    payload: {
      scene: "flower",
      options: [card("jump-here"), card("walk-flower"), card("sleep")],
    },
    answer: "walk-flower",
    narration: {
      intro: "Quiero llegar a esa flor. ¿Qué orden me lleva hasta ella?",
      retry: "Hice lo que me dijiste, pero no llegué a la flor. ¿Probamos otra orden?",
      reveal: "La orden que brilla me lleva hasta la flor.",
      success: "¡Llegué a la flor! Qué rico huele.",
    },
  },
];
