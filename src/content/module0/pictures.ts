import type { GemColor, PicId } from "@/core/activities/types";

/** Block tiles drawn as original SVG (see components/game/BlockTile). */
export type BlockPic = "grass" | "stone" | "sand" | "water" | "dirt" | "wood";

export interface Picture {
  /** Spoken (and shown as support text) when the card is tapped. */
  say: string;
  emoji?: string;
  block?: BlockPic;
  gem?: GemColor;
}

/**
 * Picture catalog for Module 0 cards. Pictograms are system emoji (rendered by the device,
 * no downloads); blocks and gems are our own SVGs. No third-party characters.
 */
export const pictures = {
  // Cubi's orders (station 0.1)
  jump: { emoji: "🤸", say: "¡Salta!" },
  spin: { emoji: "🌀", say: "¡Da una vuelta!" },
  wave: { emoji: "👋", say: "¡Saluda!" },
  dance: { emoji: "💃", say: "¡Baila!" },
  sleep: { emoji: "😴", say: "¡Duérmete!" },
  "walk-flower": { emoji: "🚶", say: "Camina hasta la flor" },
  "jump-here": { emoji: "🤸", say: "Salta en tu lugar" },
  flower: { emoji: "🌷", say: "Una flor" },

  // Sequences (station 0.2)
  dig: { emoji: "⛏️", say: "Cavar un hoyo" },
  seed: { emoji: "🌰", say: "Poner la semilla" },
  cover: { emoji: "🤲", say: "Tapar con tierra" },
  "water-can": { emoji: "💧", say: "Regar" },
  tree: { emoji: "🌳", say: "¡Un árbol!" },
  socks: { emoji: "🧦", say: "Ponerse los calcetines" },
  shoes: { emoji: "👟", say: "Ponerse los zapatos" },
  play: { emoji: "⚽", say: "Salir a jugar" },
  bread: { emoji: "🍞", say: "Sacar el pan" },
  cheese: { emoji: "🧀", say: "Poner el queso" },
  eat: { emoji: "😋", say: "¡A comer!" },

  // Patterns (station 0.3)
  grass: { block: "grass", say: "Pasto" },
  stone: { block: "stone", say: "Piedra" },
  sand: { block: "sand", say: "Arena" },
  water: { block: "water", say: "Agua" },
  dirt: { block: "dirt", say: "Tierra" },
  wood: { block: "wood", say: "Madera" },
  apple: { emoji: "🍎", say: "Manzana" },
  banana: { emoji: "🍌", say: "Plátano" },
  grapes: { emoji: "🍇", say: "Uvas" },
  tulip: { emoji: "🌷", say: "Tulipán" },
  sunflower: { emoji: "🌻", say: "Girasol" },

  // Decisions (station 0.4)
  boat: { emoji: "🚣", say: "En bote" },
  walk: { emoji: "🚶", say: "Caminando" },
  "red-light": { emoji: "🔴", say: "Luz roja" },
  "green-light": { emoji: "🟢", say: "Luz verde" },
  stop: { emoji: "✋", say: "Me detengo" },
  go: { emoji: "🚶", say: "Avanzo" },
  rain: { emoji: "🌧️", say: "Está lloviendo" },
  sun: { emoji: "☀️", say: "Hay sol" },
  umbrella: { emoji: "☂️", say: "Llevo paraguas" },
  cap: { emoji: "🧢", say: "Me pongo gorro" },

  // Events (station 0.5)
  lamp: { emoji: "💡", say: "La luz" },
  windmill: { emoji: "🎡", say: "La rueda" },
  bell: { emoji: "🔔", say: "La campana" },
  fountain: { emoji: "⛲", say: "La pileta" },
  music: { emoji: "🎵", say: "La música" },
  alarm: { emoji: "⏰", say: "Cuando suena el despertador" },
  "wake-up": { emoji: "🛏️", say: "Me levanto" },
  night: { emoji: "🌙", say: "Cuando se hace de noche" },
  "light-on": { emoji: "💡", say: "Enciendo la luz" },
  "when-rain": { emoji: "🌧️", say: "Cuando llueve" },
  "open-umbrella": { emoji: "☂️", say: "Abro el paraguas" },

  // Debugging (station 0.6)
  "shoe-in-sandwich": { emoji: "👟", say: "Poner un zapato" },
  yuck: { emoji: "🤢", say: "¡Puaj!" },
  rock: { emoji: "🪨", say: "Poner una piedra" },
  "no-tree": { emoji: "🪨", say: "No creció nada" },
  icecream: { emoji: "🍦", say: "Ponerse un helado" },
  bed: { emoji: "🛏️", say: "Irse a la cama" },

  // Decomposition (station 0.7)
  floor: { emoji: "🟫", say: "El piso" },
  walls: { emoji: "🧱", say: "Las paredes" },
  roof: { emoji: "🔺", say: "El techo" },
  house: { emoji: "🏠", say: "¡Una casa!" },
  rails: { emoji: "🛤️", say: "Las vías" },
  engine: { emoji: "🚂", say: "La locomotora" },
  wagon: { emoji: "🚃", say: "El vagón" },
  train: { emoji: "🚆", say: "¡Un tren!" },
  nap: { emoji: "😴", say: "Dormir siesta" },
  "magic-button": { emoji: "✨", say: "El botón mágico" },

  // Minigames
  cloud: { emoji: "☁️", say: "Se juntan las nubes" },
  rainbow: { emoji: "🌈", say: "Sale el arcoíris" },
  egg: { emoji: "🥚", say: "Sacar un huevo" },
  fry: { emoji: "🍳", say: "Freír el huevo" },
  plate: { emoji: "🍽️", say: "Servir en el plato" },
  toothpaste: { emoji: "🪥", say: "Poner pasta en el cepillo" },
  brushing: { emoji: "😁", say: "Cepillarse los dientes" },
  rinse: { emoji: "🚰", say: "Enjuagarse" },
  "mine-rock": { emoji: "⛏️", say: "Picar la piedra" },
  "walk-ahead": { emoji: "🚶", say: "Avanzar" },
  "take-gem": { emoji: "💎", say: "Recoger la gema" },
  "fall-asleep": { emoji: "😴", say: "Dormir una siesta" },
  asleep: { emoji: "💤", say: "¡Me quedé dormido y no llegué!" },
  plank: { emoji: "🪵", say: "Poner un tablón" },
  "jump-water": { emoji: "🏊", say: "Saltar al agua" },
  splash: { emoji: "💦", say: "¡Splash! Me mojé" },

  // Data (station 0.8)
  "gem-red": { gem: "red", say: "Gema roja" },
  "gem-blue": { gem: "blue", say: "Gema azul" },
  "gem-green": { gem: "green", say: "Gema verde" },
  "gem-yellow": { gem: "yellow", say: "Gema amarilla" },
} as const satisfies Record<PicId, Picture>;

export type KnownPicId = keyof typeof pictures;

export function getPicture(id: PicId): Picture | undefined {
  return (pictures as Record<string, Picture>)[id];
}

export const GEM_PIC: Record<GemColor, KnownPicId> = {
  red: "gem-red",
  blue: "gem-blue",
  green: "gem-green",
  yellow: "gem-yellow",
};

export const COLOR_NAMES: Record<GemColor, string> = {
  red: "roja",
  blue: "azul",
  green: "verde",
  yellow: "amarilla",
};
