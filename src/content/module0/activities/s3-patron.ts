import type { Activity } from "@/core/activities/types";

/** Station 0.3 "El Patrón" — patterns and repetition. */
export const s3Activities: Activity[] = [
  {
    id: "s3-a1",
    stationId: "s3",
    type: "pattern-complete",
    payload: {
      row: ["grass", "stone", "grass", "stone", null, null],
      options: ["grass", "stone", "sand"],
    },
    answer: ["grass", "stone"],
    narration: {
      intro: "Este camino tiene un patrón. ¿Qué bloques faltan al final?",
      retry: "Mmm, ese bloque no sigue el patrón. Mira cómo se repite.",
      reveal: "El bloque que brilla es el que sigue. ¡Pasto, piedra, pasto, piedra!",
      success: "¡El camino quedó parejito!",
    },
  },
  {
    id: "s3-a2",
    stationId: "s3",
    type: "pattern-complete",
    payload: {
      row: ["apple", "apple", "banana", "apple", "apple", null],
      options: ["apple", "banana", "grapes"],
    },
    answer: ["banana"],
    narration: {
      intro: "Manzana, manzana, plátano… ¿Qué fruta va al final?",
      retry: "Esa fruta no sigue el patrón. Dilo en voz alta conmigo.",
      reveal: "La fruta que brilla completa el patrón.",
      success: "¡Exacto! Manzana, manzana, plátano.",
    },
  },
  {
    id: "s3-a3",
    stationId: "s3",
    type: "pattern-sound",
    payload: { sounds: ["clap", "drum"], rhythm: ["clap", "drum", "clap", "drum"] },
    answer: ["clap", "drum", "clap", "drum"],
    narration: {
      intro: "Escucha mi ritmo y repítelo tocando los botones.",
      retry: "¡Casi! Escucha otra vez el ritmo.",
      reveal: "Sigue los botones que brillan, uno por uno.",
      success: "¡Qué buen ritmo! Se repite, se repite.",
    },
  },
  {
    id: "s3-a4",
    stationId: "s3",
    type: "count-repeat",
    payload: {
      row: ["tulip", "sunflower", "tulip", "sunflower", "tulip", "sunflower"],
      unit: ["tulip", "sunflower"],
      choices: [2, 3, 4],
    },
    answer: 3,
    narration: {
      intro: "Tulipán y girasol. ¿Cuántas veces se repite esa pareja?",
      retry: "Cuenta las parejas con el dedo, una por una.",
      reveal: "Mira: una, dos, tres parejas.",
      success: "¡Tres veces! Si se repite, lo digo una vez y cuántas veces.",
    },
  },
];
