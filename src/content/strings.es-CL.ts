/**
 * All child- and parent-facing UI text, in Chilean Spanish.
 * Entries the child hears are `Narratable`: `text` is shown as support, `speech` is read aloud
 * (defaults to `text`). Never put user-facing strings directly in components.
 * Level and activity narrations live next to their content (src/content/worlds, src/content/module0).
 */
export interface Narratable {
  id: string;
  text: string;
  speech?: string;
}

const n = (id: string, text: string, speech?: string): Narratable =>
  speech === undefined ? { id, text } : { id, text, speech };

export const strings = {
  app: {
    title: "CuboCódigo",
    description: "Aprende a darle órdenes al mundo de bloques junto a Cubi.",
  },
  home: {
    greeting: n("home.greeting", "¡Hola! Soy Cubi", "¡Hola! Soy Cubi. ¿Jugamos?"),
    play: n("home.play", "Jugar", "¡Vamos a mi isla!"),
    cubiLabel: "Cubi, el robot cubo",
  },
  nav: {
    home: n("nav.home", "Inicio", "Volver al inicio"),
    island: n("nav.island", "Isla", "Volver a la isla"),
    book: n("nav.book", "Libro de Cubi", "El libro de Cubi"),
    mute: n("nav.mute", "Silenciar"),
    unmute: n("nav.unmute", "Activar sonido"),
    listen: n("nav.listen", "Escuchar otra vez"),
  },
  island: {
    title: "La isla de Cubi",
    welcome: n(
      "island.welcome",
      "La isla de Cubi",
      "¡Esta es mi isla flotante! Está vacía. Toca un punto brillante para empezar a construirla.",
    ),
    next: n("island.next", "¡Sigue aquí!", "Toca el punto que brilla para seguir."),
    growing: n("island.growing", "¡La isla está creciendo!"),
    allDone: n(
      "island.allDone",
      "¡Isla completa!",
      "¡La isla está completa y el portal está abierto! Muy pronto vamos a cruzarlo juntos.",
    ),
    portalSoon: n(
      "island.portalSoon",
      "Portal",
      "¡El portal lleva al Mundo de la Pradera! Muy pronto lo vamos a abrir.",
    ),
    portalLocked: n(
      "island.portalLocked",
      "Gran Terraformación",
      "Esta es la aventura final. Te recomiendo terminar primero las otras estaciones.",
    ),
    station: (order: number, name: string) =>
      n(`island.station.${order}`, `${order}. ${name}`, `Estación ${order}: ${name}.`),
    done: "Completada",
  },
  station: {
    start: n("station.start", "Empezar", "¡Empecemos!"),
    confirm: n("station.confirm", "¡Listo!"),
    clear: n("station.clear", "Borrar", "Borro y empezamos de nuevo."),
    sticker: n("station.sticker", "¡Una página nueva para mi libro!"),
    backToIsland: n(
      "station.backToIsland",
      "Volver a la isla",
      "¡Vamos a ver cómo creció la isla!",
    ),
    finalPhrases: n("station.finalPhrases", "¡Repasemos todo lo que aprendimos!"),
    progress: (current: number, total: number) => `${current} de ${total}`,
  },
  activity: {
    play: n("activity.play", "Mirar", "Mira con atención."),
    listenRhythm: n("activity.listenRhythm", "Escuchar el ritmo"),
    whichLever: (effect: string) => `¿Qué palanca hace esto? ${effect}`,
    lever: (color: string) => `Palanca ${color}`,
    gem: (color: string) => `Gema ${color}`,
    box: (color: string) => `Caja ${color}`,
    spot: (n: number) => `Hoyo ${n}`,
    howMany: (color: string) => `¿Cuántas gemas hay en la caja ${color}?`,
    saveRecipe: n("activity.saveRecipe", "Guardar en el botón mágico"),
    useRecipe: n("activity.useRecipe", "Botón mágico", "¡Botón mágico!"),
    recipeSpots: n(
      "activity.recipeSpots",
      "¡Ahora úsalo!",
      "¡Listo! Ahora toca el botón mágico una vez por cada hoyo.",
    ),
    plusOne: n("activity.plusOne", "Más uno"),
    replay: n("activity.replay", "Ver otra vez"),
    did: (say: string) => `¡Hecho! ${say}`,
    pickReplacement: n("activity.pickReplacement", "¿Por cuál lo cambio?"),
    sounds: { clap: "Palmas", drum: "Tambor", bell: "Campana", whistle: "Silbato" },
    number: (value: number) =>
      ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis"][value] ?? String(value),
  },
  book: {
    title: n("book.title", "El Libro de Cubi", "Mi libro con todas las ideas que aprendimos."),
    locked: n("book.locked", "Página secreta", "Esta página aparece cuando terminas su estación."),
  },
} as const;

/** Every fixed narratable entry, for validation in tests and (Phase 3) audio pregeneration. */
export const narratables: readonly Narratable[] = [
  strings.home.greeting,
  strings.home.play,
  ...Object.values(strings.nav),
  strings.island.welcome,
  strings.island.next,
  strings.island.growing,
  strings.island.allDone,
  strings.island.portalSoon,
  strings.island.portalLocked,
  strings.station.start,
  strings.station.confirm,
  strings.station.clear,
  strings.station.sticker,
  strings.station.backToIsland,
  strings.station.finalPhrases,
  strings.activity.play,
  strings.activity.listenRhythm,
  strings.activity.saveRecipe,
  strings.activity.useRecipe,
  strings.activity.recipeSpots,
  strings.activity.plusOne,
  strings.activity.replay,
  strings.activity.pickReplacement,
  strings.book.title,
  strings.book.locked,
];
