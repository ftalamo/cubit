import { commands } from "./commands";
import { minigames } from "./minigames";
import { COLOR_NAMES, pictures } from "./module0/pictures";
import { stations } from "./module0/stations";
import { strings, type Narratable } from "./strings.es-CL";
import { allLevels, conceptReminder, worlds } from "./worlds";

/** Parts of `strings` that are never spoken (adult area, visual-only notices). */
const SILENT_STRING_GROUPS = new Set(["parents", "rotate", "app"]);
/** Content fields that are data or adult text, never narration. */
const SILENT_KEYS = new Set([
  "id",
  "worldId",
  "tiles",
  "unpluggedTip",
  "type",
  "color",
  "concept",
  "icon",
  "emoji",
  "block",
  "dir",
  "command",
  "commandId",
  "answer",
  "pic",
  "ask",
  "effect",
  "item",
  "newCommand",
]);

const looksLikeId = (s: string) =>
  !/\s/.test(s) && (/[\d_-]/.test(s) || /[a-z][A-Z]/.test(s) || /^[A-Z]+$/.test(s));
const hasLetters = (s: string) => /\p{L}/u.test(s);
/** Java snippets shown on the bridge cards are read from the screen, not narrated. */
const isCode = (s: string) => /[;(){}]/.test(s);

function isNarratable(v: unknown): v is Narratable {
  return typeof v === "object" && v !== null && "id" in v && "text" in v;
}

function walk(value: unknown, out: Set<string>, key = ""): void {
  if (SILENT_KEYS.has(key)) return;
  if (typeof value === "string") {
    if (hasLetters(value) && !looksLikeId(value) && !isCode(value)) out.add(value);
    return;
  }
  if (isNarratable(value)) {
    out.add(value.speech ?? value.text);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) walk(item, out, key);
    return;
  }
  if (typeof value === "object" && value !== null) {
    for (const [k, v] of Object.entries(value)) walk(v, out, k);
  }
}

const speechOf = (n: Narratable | string) => (typeof n === "string" ? n : (n.speech ?? n.text));

/**
 * Every line Cubi can say, for pre-recording (scripts/generate-audio.ts).
 * Lines built at runtime with a child's name are not included: they use the device voice.
 */
export function narrationLines(): string[] {
  const out = new Set<string>();
  for (const [group, value] of Object.entries(strings)) {
    if (!SILENT_STRING_GROUPS.has(group)) walk(value, out);
  }
  walk(commands, out);
  walk(pictures, out);
  walk(stations, out);
  walk(minigames, out);
  walk(worlds, out);

  const s = strings;
  const colors = Object.values(COLOR_NAMES);
  const add = (n: Narratable | string) => out.add(speechOf(n));
  for (const c of colors) {
    add(s.activity.lever(c));
    add(s.activity.gem(c));
    add(s.activity.box(c));
    add(s.activity.howMany(c));
  }
  for (let i = 0; i <= 12; i++) add(s.activity.number(i));
  for (const p of Object.values(pictures)) if (p.say) add(s.activity.whichLever(p.say));
  for (const st of stations) add(s.island.station(st.order, st.name));
  for (const w of worlds) {
    add(s.world.nextWorld(w.name));
    add(s.map.worldLabel(w.order, w.name));
  }
  for (let order = 1; order <= 12; order++) add(s.world.level(order, false));
  add(s.world.level(1, true));
  for (let t = 2; t <= 5; t++) add(s.game.repeatTimes(t));
  for (let n = 0; n <= 3; n++) add(s.game.stars(n));
  for (const g of minigames) add(s.minigame.open(g.name));
  for (const level of allLevels) {
    const reminder = conceptReminder(level.concept);
    if (reminder) add(reminder);
  }
  return [...out]
    .map((line) => line.trim())
    .filter(Boolean)
    .sort();
}
