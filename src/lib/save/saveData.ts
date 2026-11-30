/**
 * Versioned save data kept only on this device (localStorage). Pure helpers:
 * defaults, validation of untrusted JSON (imports and old saves), migration from the
 * pre-profile stores, and profile/progress updates. No React, no storage access.
 */
import { mergeRecord, type ProgressRecord } from "@/core/progress";
import { REPEAT_MAX, REPEAT_MIN, type Chip } from "@/lib/game/chips";
import { emptyCreativeWorld, type CreativeWorld } from "@/lib/game/creative";

export const SAVE_VERSION = 1;
export const MAX_PROFILES = 3;
export const SAVE_KEY = "cubocodigo:save";
export const LEGACY_KEYS = {
  levels: "cubocodigo:levels",
  module0: "cubocodigo:module0",
  creative: "cubocodigo:creative",
  audio: "cubocodigo:audio",
} as const;

export type Mode = "icons" | "blocks" | "bridge" | "java";
export const MODES: readonly Mode[] = ["icons", "blocks", "bridge", "java"];
/** Representation modes already built (the rest show as "próximamente"). */
export const AVAILABLE_MODES: readonly Mode[] = ["icons"];

export const SESSION_OPTIONS = [0, 10, 15, 20, 30] as const;

export const AVATARS = ["turquesa", "naranjo", "morado", "rojo", "amarillo", "verde"] as const;
export type AvatarId = (typeof AVATARS)[number];

export interface Profile {
  id: string;
  name: string;
  avatar: AvatarId;
  /** Parent chose to skip Module 0 for this child. */
  skipModule0: boolean;
}

export interface Settings {
  mode: Mode;
  /** voiceURI of the chosen speechSynthesis voice; "" = automatic Spanish voice. */
  voice: string;
  speechRate: number;
  /** 0 = no limit. */
  sessionMinutes: number;
  sfx: boolean;
  muted: boolean;
}

export interface ProfileData {
  /** Levels, minigames ("mg-*") and Module 0 stations ("m0-*"). */
  progress: Record<string, ProgressRecord>;
  /** Island stages already shown with their terraforming animation. */
  animatedStages: number[];
  creative: { world: CreativeWorld; chips: Chip[] };
}

export interface SessionState {
  /** Active play time in the current session (ms). */
  usedMs: number;
  /** Last time active play was counted (epoch ms). */
  lastTickAt: number;
  /** The "recharge battery" screen is up until a parent reopens it. */
  locked: boolean;
}

export interface SaveData {
  version: typeof SAVE_VERSION;
  profiles: Profile[];
  activeProfileId: string;
  data: Record<string, ProfileData>;
  settings: Settings;
  session: SessionState;
}

export const DEFAULT_SETTINGS: Settings = {
  mode: "icons",
  voice: "",
  speechRate: 0.9,
  sessionMinutes: 0,
  sfx: true,
  muted: false,
};

export const M0_PREFIX = "m0-";
export const m0RecordId = (stationId: string) => `${M0_PREFIX}${stationId}`;

export function emptyProfileData(): ProfileData {
  return { progress: {}, animatedStages: [], creative: { world: emptyCreativeWorld(), chips: [] } };
}

export function defaultProfile(id = "p1", avatar: AvatarId = "turquesa"): Profile {
  return { id, name: "Jugador 1", avatar, skipModule0: false };
}

export function defaultSave(): SaveData {
  const profile = defaultProfile();
  return {
    version: SAVE_VERSION,
    profiles: [profile],
    activeProfileId: profile.id,
    data: { [profile.id]: emptyProfileData() },
    settings: { ...DEFAULT_SETTINGS },
    session: { usedMs: 0, lastTickAt: 0, locked: false },
  };
}

// ---------------------------------------------------------------------------
// Validation of untrusted JSON (old saves, imported backups)
// ---------------------------------------------------------------------------

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function cleanRecord(v: unknown): ProgressRecord | undefined {
  if (!isObj(v)) return undefined;
  const { stars, bestBlocks, completedAt } = v;
  if (!isNum(stars) || ![0, 1, 2, 3].includes(stars)) return undefined;
  return {
    stars: stars as ProgressRecord["stars"],
    bestBlocks: isNum(bestBlocks) && bestBlocks >= 0 ? Math.floor(bestBlocks) : 0,
    completedAt: isStr(completedAt) ? completedAt.slice(0, 40) : "",
  };
}

function cleanProgress(v: unknown): Record<string, ProgressRecord> {
  const out: Record<string, ProgressRecord> = {};
  if (!isObj(v)) return out;
  for (const [id, raw] of Object.entries(v)) {
    const record = cleanRecord(raw);
    if (record && /^[\w-]{1,40}$/.test(id)) out[id] = record;
  }
  return out;
}

function cleanCreativeWorld(v: unknown): CreativeWorld {
  const empty = emptyCreativeWorld();
  if (!isObj(v)) return empty;
  const size = empty.tiles.length;
  const tiles = Array.isArray(v.tiles) ? v.tiles : [];
  const validTiles =
    tiles.length === size &&
    tiles.every((row) => isStr(row) && row.length === size && /^[GDAPHSTOW]+$/.test(row));
  const cubi = isObj(v.cubi) ? v.cubi : {};
  const inGrid = (n: unknown): n is number => isNum(n) && n >= 0 && n < size && n % 1 === 0;
  const dirs = ["N", "E", "S", "W"];
  const items = Array.isArray(v.items)
    ? v.items.filter(
        (it): it is CreativeWorld["items"][number] =>
          isObj(it) && inGrid(it.x) && inGrid(it.y) && ["apple", "gem"].includes(it.type as string),
      )
    : [];
  return {
    tiles: validTiles ? (tiles as string[]) : empty.tiles,
    cubi:
      inGrid(cubi.x) && inGrid(cubi.y) && dirs.includes(cubi.dir as string)
        ? { x: cubi.x, y: cubi.y, dir: cubi.dir as CreativeWorld["cubi"]["dir"] }
        : empty.cubi,
    items: items.map((it) => ({ x: it.x, y: it.y, type: it.type })),
  };
}

const CHIP_COMMANDS = ["move", "turnLeft", "turnRight", "collect", "mine", "place", "repeat"];

function cleanChips(v: unknown, depth = 0): Chip[] {
  if (!Array.isArray(v) || depth > 3) return [];
  const out: Chip[] = [];
  for (const raw of v.slice(0, 60)) {
    if (!isObj(raw) || !isStr(raw.uid) || !CHIP_COMMANDS.includes(raw.command as string)) continue;
    const chip: Chip = { uid: raw.uid.slice(0, 40), command: raw.command as Chip["command"] };
    if (chip.command === "repeat") {
      chip.times = isNum(raw.times)
        ? Math.min(REPEAT_MAX, Math.max(REPEAT_MIN, Math.floor(raw.times)))
        : 2;
      chip.body = cleanChips(raw.body, depth + 1);
    }
    if (
      chip.command === "place" &&
      ["grass", "dirt", "stone", "wood", "plank", "sand"].includes(raw.block as string)
    ) {
      chip.block = raw.block as Chip["block"];
    }
    out.push(chip);
  }
  return out;
}

function cleanProfileData(v: unknown): ProfileData {
  if (!isObj(v)) return emptyProfileData();
  const creative = isObj(v.creative) ? v.creative : {};
  return {
    progress: cleanProgress(v.progress),
    animatedStages: Array.isArray(v.animatedStages)
      ? [...new Set(v.animatedStages.filter((n): n is number => isNum(n) && n >= 0 && n < 20))]
      : [],
    creative: { world: cleanCreativeWorld(creative.world), chips: cleanChips(creative.chips) },
  };
}

export function cleanName(name: unknown, fallback: string): string {
  if (!isStr(name)) return fallback;
  const trimmed = name.replace(/\s+/g, " ").trim().slice(0, 20);
  return trimmed || fallback;
}

function cleanSettings(v: unknown): Settings {
  const s = isObj(v) ? v : {};
  return {
    mode: MODES.includes(s.mode as Mode) ? (s.mode as Mode) : DEFAULT_SETTINGS.mode,
    voice: isStr(s.voice) ? s.voice.slice(0, 200) : "",
    speechRate:
      isNum(s.speechRate) && s.speechRate >= 0.5 && s.speechRate <= 1.5
        ? s.speechRate
        : DEFAULT_SETTINGS.speechRate,
    sessionMinutes: (SESSION_OPTIONS as readonly number[]).includes(s.sessionMinutes as number)
      ? (s.sessionMinutes as number)
      : 0,
    sfx: typeof s.sfx === "boolean" ? s.sfx : true,
    muted: typeof s.muted === "boolean" ? s.muted : false,
  };
}

/**
 * Turns any parsed JSON into a valid SaveData, or undefined if it isn't a CuboCódigo save.
 * Unknown fields are dropped; broken parts fall back to defaults.
 */
export function parseSave(raw: unknown): SaveData | undefined {
  if (!isObj(raw) || raw.version !== SAVE_VERSION || !Array.isArray(raw.profiles)) {
    return undefined;
  }
  const profiles: Profile[] = [];
  for (const p of raw.profiles) {
    if (profiles.length >= MAX_PROFILES) break;
    if (!isObj(p) || !isStr(p.id) || !/^[\w-]{1,20}$/.test(p.id)) continue;
    if (profiles.some((q) => q.id === p.id)) continue;
    profiles.push({
      id: p.id,
      name: cleanName(p.name, `Jugador ${profiles.length + 1}`),
      avatar: AVATARS.includes(p.avatar as AvatarId) ? (p.avatar as AvatarId) : "turquesa",
      skipModule0: p.skipModule0 === true,
    });
  }
  if (profiles.length === 0) return undefined;
  const rawData = isObj(raw.data) ? raw.data : {};
  const data: Record<string, ProfileData> = {};
  for (const p of profiles) data[p.id] = cleanProfileData(rawData[p.id]);
  const active =
    isStr(raw.activeProfileId) && profiles.some((p) => p.id === raw.activeProfileId)
      ? raw.activeProfileId
      : profiles[0].id;
  const session = isObj(raw.session) ? raw.session : {};
  return {
    version: SAVE_VERSION,
    profiles,
    activeProfileId: active,
    data,
    settings: cleanSettings(raw.settings),
    session: {
      usedMs: isNum(session.usedMs) && session.usedMs >= 0 ? session.usedMs : 0,
      lastTickAt: isNum(session.lastTickAt) ? session.lastTickAt : 0,
      locked: session.locked === true,
    },
  };
}

/** Parses a backup file's text. Returns undefined for anything that isn't a valid save. */
export function parseBackup(text: string): SaveData | undefined {
  try {
    return parseSave(JSON.parse(text));
  } catch {
    return undefined;
  }
}

export function serializeBackup(save: SaveData): string {
  return JSON.stringify({ ...save, session: { usedMs: 0, lastTickAt: 0, locked: false } }, null, 2);
}

// ---------------------------------------------------------------------------
// Migration from the stores used before profiles existed (v0.2–v0.6)
// ---------------------------------------------------------------------------

/** Zustand persist wraps state as { state, version }. */
function legacyState(text: string | null): Json {
  if (!text) return {};
  try {
    const parsed: unknown = JSON.parse(text);
    return isObj(parsed) && isObj(parsed.state) ? parsed.state : {};
  } catch {
    return {};
  }
}

/**
 * Builds the first SaveData from the old per-feature stores, so progress made before
 * profiles existed lands in "Jugador 1". Returns undefined when there was nothing saved.
 */
export function migrateLegacy(read: (key: string) => string | null): SaveData | undefined {
  const texts = Object.values(LEGACY_KEYS).map((k) => read(k));
  if (texts.every((t) => t === null)) return undefined;
  const levels = legacyState(read(LEGACY_KEYS.levels));
  const module0 = legacyState(read(LEGACY_KEYS.module0));
  const creative = legacyState(read(LEGACY_KEYS.creative));
  const audio = legacyState(read(LEGACY_KEYS.audio));

  const save = defaultSave();
  const data = save.data[save.activeProfileId];
  data.progress = cleanProgress(levels.best);
  const completed = Array.isArray(module0.completed) ? module0.completed : [];
  for (const id of completed) {
    if (isStr(id) && /^[\w-]{1,20}$/.test(id)) {
      data.progress[m0RecordId(id)] = { stars: 3, bestBlocks: 0, completedAt: "" };
    }
  }
  data.animatedStages = cleanProfileData({ animatedStages: module0.animatedStages }).animatedStages;
  data.creative = {
    world: cleanCreativeWorld(creative.world),
    chips: cleanChips(creative.chips),
  };
  save.settings.muted = audio.muted === true;
  return save;
}

// ---------------------------------------------------------------------------
// Updates (immutable)
// ---------------------------------------------------------------------------

export function activeData(save: SaveData): ProfileData {
  return save.data[save.activeProfileId] ?? emptyProfileData();
}

export function activeProfile(save: SaveData): Profile {
  return save.profiles.find((p) => p.id === save.activeProfileId) ?? save.profiles[0];
}

function withActiveData(save: SaveData, update: (d: ProfileData) => ProfileData): SaveData {
  return { ...save, data: { ...save.data, [save.activeProfileId]: update(activeData(save)) } };
}

export function recordResult(
  save: SaveData,
  id: string,
  stars: 1 | 2 | 3,
  blocks: number,
  now: string,
): SaveData {
  const data = activeData(save);
  const merged = mergeRecord(data.progress[id], { stars, bestBlocks: blocks, completedAt: now });
  if (merged === data.progress[id]) return save;
  return withActiveData(save, (d) => ({ ...d, progress: { ...d.progress, [id]: merged } }));
}

export function markAnimated(save: SaveData, stages: number[]): SaveData {
  return withActiveData(save, (d) => ({
    ...d,
    animatedStages: [...new Set([...d.animatedStages, ...stages])],
  }));
}

export function setCreative(save: SaveData, creative: Partial<ProfileData["creative"]>): SaveData {
  return withActiveData(save, (d) => ({ ...d, creative: { ...d.creative, ...creative } }));
}

/** Module 0 station ids completed by the active profile. */
export function module0Completed(data: ProfileData): string[] {
  return Object.keys(data.progress)
    .filter((id) => id.startsWith(M0_PREFIX))
    .map((id) => id.slice(M0_PREFIX.length));
}

export function nextProfileId(save: SaveData): string {
  for (let i = 1; ; i++) {
    const id = `p${i}`;
    if (!save.profiles.some((p) => p.id === id)) return id;
  }
}

export function addProfile(save: SaveData, name: string, avatar: AvatarId): SaveData {
  if (save.profiles.length >= MAX_PROFILES) return save;
  const id = nextProfileId(save);
  const profile: Profile = {
    id,
    name: cleanName(name, `Jugador ${save.profiles.length + 1}`),
    avatar,
    skipModule0: false,
  };
  return {
    ...save,
    profiles: [...save.profiles, profile],
    activeProfileId: id,
    data: { ...save.data, [id]: emptyProfileData() },
  };
}

export function updateProfile(
  save: SaveData,
  id: string,
  patch: Partial<Omit<Profile, "id">>,
): SaveData {
  return {
    ...save,
    profiles: save.profiles.map((p) =>
      p.id === id
        ? {
            ...p,
            ...patch,
            name: patch.name === undefined ? p.name : cleanName(patch.name, p.name),
          }
        : p,
    ),
  };
}

/** Removes a profile and its progress. The last profile can't be removed. */
export function removeProfile(save: SaveData, id: string): SaveData {
  if (save.profiles.length <= 1 || !save.profiles.some((p) => p.id === id)) return save;
  const profiles = save.profiles.filter((p) => p.id !== id);
  const data = { ...save.data };
  delete data[id];
  return {
    ...save,
    profiles,
    data,
    activeProfileId: save.activeProfileId === id ? profiles[0].id : save.activeProfileId,
  };
}

export function selectProfile(save: SaveData, id: string): SaveData {
  return save.profiles.some((p) => p.id === id) ? { ...save, activeProfileId: id } : save;
}

export function resetProfileProgress(save: SaveData, id: string): SaveData {
  if (!save.data[id]) return save;
  return { ...save, data: { ...save.data, [id]: emptyProfileData() } };
}

// ---------------------------------------------------------------------------
// Session limit
// ---------------------------------------------------------------------------

/** A gap longer than this between ticks starts a new session. */
export const SESSION_GAP_MS = 30 * 60 * 1000;
/** Ticks longer than this (tab asleep, device suspended) count as this much. */
export const MAX_TICK_MS = 60 * 1000;

/** Counts active play time; locks once the parent-set limit is reached. */
export function tickSession(session: SessionState, now: number, limitMinutes: number) {
  if (session.locked) return session;
  const gap = now - session.lastTickAt;
  const usedMs =
    session.lastTickAt === 0 || gap > SESSION_GAP_MS || gap < 0
      ? 0
      : session.usedMs + Math.min(gap, MAX_TICK_MS);
  const locked = limitMinutes > 0 && usedMs >= limitMinutes * 60 * 1000;
  return { usedMs, lastTickAt: now, locked };
}

export function unlockSession(now: number): SessionState {
  return { usedMs: 0, lastTickAt: now, locked: false };
}

// ---------------------------------------------------------------------------
// Parent gate
// ---------------------------------------------------------------------------

export interface GateQuestion {
  a: number;
  b: number;
  answer: number;
}

/** Adult arithmetic: a product of two numbers from 6 to 9 (random source injectable). */
export function gateQuestion(random: () => number = Math.random): GateQuestion {
  const pick = () => 6 + Math.floor(random() * 4);
  const a = pick();
  const b = pick();
  return { a, b, answer: a * b };
}

export function checkGateAnswer(question: GateQuestion, input: string): boolean {
  const value = input.trim();
  return /^\d{1,3}$/.test(value) && Number(value) === question.answer;
}
