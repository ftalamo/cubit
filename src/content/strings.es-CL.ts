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
    map: n("nav.map", "Niveles", "Volver a los niveles"),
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
      "¡La isla está completa y el portal está abierto! Tócalo para ir a La Pradera.",
    ),
    portalSoon: n("island.portalSoon", "Portal a La Pradera", "¡Crucemos el portal a La Pradera!"),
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
  world: {
    title: (name: string) => name,
    nextWorld: (name: string) => n(`world.next.${name}`, name, `¡Vamos a ${name}!`),
    level: (order: number, challenge: boolean) =>
      n(
        `world.level.${order}`,
        challenge ? "Desafío" : `Nivel ${order}`,
        challenge ? "Nivel desafío" : `Nivel ${order}`,
      ),
    backToMap: n("world.backToMap", "Niveles", "Volver a los niveles"),
  },
  game: {
    levelTitle: (worldOrder: number, order: number, challenge: boolean) =>
      challenge ? `Mundo ${worldOrder} · Desafío` : `Mundo ${worldOrder} · Nivel ${order}`,
    run: n("game.run", "Ejecutar", "¡A ver qué pasa!"),
    step: n("game.step", "Paso", "Un paso"),
    reset: n("game.reset", "Reiniciar", "Volvamos al inicio"),
    stop: n("game.stop", "Detener"),
    hint: n("game.hint", "Pista"),
    clear: n("game.clear", "Borrar todo", "Borré todas las fichas."),
    trash: n("game.trash", "Papelera", "Arrastra aquí una ficha para borrarla."),
    speedSlow: n("game.speedSlow", "Lento", "Voy a ir lento."),
    speedNormal: n("game.speedNormal", "Normal", "Velocidad normal."),
    speedFast: n("game.speedFast", "Rápido", "¡Voy a ir rápido!"),
    programLabel: "Programa de Cubi",
    toolboxLabel: "Fichas",
    emptyProgram: n(
      "game.emptyProgram",
      "Arrastra fichas aquí",
      "Primero pon fichas en mi programa.",
    ),
    full: n("game.full", "¡No caben más fichas!"),
    repeatTimes: (times: number) =>
      n(
        `game.repeat.${times}`,
        `Repetir ${times} veces`,
        `Repetir ${["", "", "dos", "tres", "cuatro", "cinco"][times] ?? times} veces`,
      ),
    closeRepeat: n(
      "game.closeRepeat",
      "Listo el repetir",
      "Listo. Las próximas fichas van afuera del repetir.",
    ),
    next: n("game.next", "Siguiente nivel", "¡Vamos al siguiente nivel!"),
    replay: n("game.replay", "Jugar otra vez", "¡Otra vez!"),
    stars: (count: number) =>
      n(
        `game.stars.${count}`,
        `${count} estrellas`,
        count === 1 ? "¡Ganaste una estrella!" : `¡Ganaste ${count} estrellas!`,
      ),
    tryFewer: n("game.tryFewer", "¿Puedes hacerlo con menos fichas?"),
    errors: {
      bumpedIntoBlock: n(
        "game.error.bumped",
        "¡Pum!",
        "¡Pum! Choqué con algo. Mira bien el camino y probemos de nuevo.",
      ),
      fellInWater: n(
        "game.error.water",
        "¡Splash!",
        "¡Splash! Me caí al agua. ¡Ups, probemos de nuevo!",
      ),
      outOfBounds: n(
        "game.error.bounds",
        "¡Uy!",
        "¡Uy! Casi me salgo del mapa. Probemos otro camino.",
      ),
      nothingToCollect: n(
        "game.error.nothing",
        "¡Nada!",
        "Aquí no hay nada para recoger. Tengo que estar encima de la manzana.",
      ),
      nothingToMine: n("game.error.mine", "¡Nada!", "Aquí no hay nada para picar."),
      cannotPlace: n("game.error.place", "¡No cabe!", "Aquí no puedo poner un bloque."),
      unknownFunction: n("game.error.function", "¿Eh?", "No conozco esa receta."),
      stepLimit: n(
        "game.error.dizzy",
        "¡Me mareé!",
        "¡Me mareé dando vueltas! Revisemos el programa.",
      ),
    },
    notReached: n("game.notReached", "¡Casi!", "Terminé, pero no llegué a la bandera. ¿Qué falta?"),
    notCollected: n(
      "game.notCollected",
      "¡Casi!",
      "Terminé, pero me faltó recoger algo. ¿Qué falta?",
    ),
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
  strings.world.backToMap,
  strings.game.run,
  strings.game.step,
  strings.game.reset,
  strings.game.stop,
  strings.game.hint,
  strings.game.clear,
  strings.game.trash,
  strings.game.speedSlow,
  strings.game.speedNormal,
  strings.game.speedFast,
  strings.game.emptyProgram,
  strings.game.full,
  strings.game.closeRepeat,
  strings.game.next,
  strings.game.replay,
  strings.game.tryFewer,
  ...Object.values(strings.game.errors),
  strings.game.notReached,
  strings.game.notCollected,
];
