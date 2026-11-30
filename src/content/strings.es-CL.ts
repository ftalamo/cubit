/**
 * All child- and parent-facing text, in Chilean Spanish.
 * Entries the child hears are `Narratable`: `text` is shown as support, `speech` is read aloud
 * (defaults to `text`). Never put user-facing strings directly in components.
 */
export interface Narratable {
  id: string;
  text: string;
  speech?: string;
}

export const strings = {
  app: {
    title: "CuboCódigo",
    description: "Aprende a darle órdenes al mundo de bloques junto a Cubi.",
  },
  home: {
    greeting: {
      id: "home.greeting",
      text: "¡Hola! Soy Cubi",
      speech: "¡Hola! Soy Cubi. ¿Jugamos?",
    },
    play: {
      id: "home.play",
      text: "Jugar",
      speech: "¡Muy pronto vamos a jugar juntos! Estoy preparando la isla.",
    },
    cubiLabel: "Cubi, el robot cubo",
  },
} as const satisfies {
  app: { title: string; description: string };
  home: { greeting: Narratable; play: Narratable; cubiLabel: string };
};

/** Every narratable entry, for validation in tests and (Phase 3) audio pregeneration. */
export const narratables: readonly Narratable[] = [strings.home.greeting, strings.home.play];
