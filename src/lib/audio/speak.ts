import type { Narratable } from "@/content/strings.es-CL";
import { useSaveStore } from "@/lib/store/saveStore";
import { narrationKey } from "./narrationKey";
import { pickSpanishVoice } from "./voice";

export type SpeakInput = Narratable | string;

export interface SpeakOptions {
  /** Queue after the current narration instead of cancelling it. */
  queue?: boolean;
  rate?: number;
}

/** Settings value that forces the device voice even when recordings exist. */
export const DEVICE_VOICE = "device";
/** Recordings are generated at this base rate; the speed slider scales from it. */
const BASE_RATE = 0.9;
/** Slightly higher pitch makes the device voice friendlier for Cubi. */
const DEVICE_PITCH = 1.2;

function textOf(input: SpeakInput): string {
  return typeof input === "string" ? input : (input.speech ?? input.text);
}

function synth(): SpeechSynthesis | undefined {
  return typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis
    : undefined;
}

// ---------------------------------------------------------------------------
// Recorded narration (public/audio, made by scripts/generate-audio.ts)
// ---------------------------------------------------------------------------

let recorded: Set<string> | null = null;
let loading: Promise<void> | null = null;

/** Loads the list of recorded lines once (same-origin file; missing = device voice only). */
export function loadRecordings(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  loading ??= fetch("/audio/manifest.json")
    .then((res) => (res.ok ? (res.json() as Promise<unknown>) : []))
    .then((keys) => {
      recorded = new Set(Array.isArray(keys) ? keys.filter((k) => typeof k === "string") : []);
    })
    .catch(() => {
      recorded = new Set();
    });
  return loading;
}

// ---------------------------------------------------------------------------
// One queue for recordings and device speech
// ---------------------------------------------------------------------------

interface Item {
  text: string;
  rate: number;
}

let queue: Item[] = [];
let playing = false;
let current: HTMLAudioElement | null = null;
/** Bumped on cancel so callbacks from a cancelled line are ignored. */
let generation = 0;

function speakWithDevice(item: Item, done: () => void): void {
  const s = synth();
  if (!s) return done();
  const settings = useSaveStore.getState().settings;
  const utterance = new SpeechSynthesisUtterance(item.text);
  const voices = s.getVoices();
  const chosen =
    settings.voice !== "" && settings.voice !== DEVICE_VOICE
      ? voices.find((v) => v.voiceURI === settings.voice)
      : undefined;
  const voice = chosen ?? pickSpanishVoice(voices);
  utterance.lang = voice?.lang ?? "es-CL";
  if (voice) utterance.voice = voice;
  utterance.rate = item.rate;
  utterance.pitch = DEVICE_PITCH;
  utterance.onend = done;
  utterance.onerror = done;
  s.speak(utterance);
}

function playNext(): void {
  const item = queue.shift();
  if (!item) {
    playing = false;
    current = null;
    return;
  }
  playing = true;
  const gen = generation;
  const done = () => {
    if (gen === generation) playNext();
  };
  const settings = useSaveStore.getState().settings;
  const key = narrationKey(item.text);
  if (settings.voice === "" && recorded?.has(key)) {
    const audio = new Audio(`/audio/${key}.mp3`);
    audio.playbackRate = item.rate / BASE_RATE;
    audio.preservesPitch = true;
    let fellBack = false;
    const fallback = () => {
      if (fellBack || gen !== generation) return;
      fellBack = true;
      speakWithDevice(item, done);
    };
    audio.onended = done;
    audio.onerror = fallback;
    current = audio;
    audio.play().catch(fallback);
    return;
  }
  speakWithDevice(item, done);
}

function cancel(): void {
  generation += 1;
  queue = [];
  playing = false;
  if (current) {
    current.onended = null;
    current.onerror = null;
    current.pause();
    current = null;
  }
  synth()?.cancel();
}

/**
 * Narration with a single queue: by default a new line cancels the previous one.
 * Plays Cubi's recorded voice when the line was pre-recorded, otherwise the device's
 * speechSynthesis. Never uses the network beyond this site's own files. Respects mute.
 */
export function speak(input: SpeakInput, options: SpeakOptions = {}): void {
  if (typeof window === "undefined") return;
  void loadRecordings();
  if (!options.queue) cancel();
  const settings = useSaveStore.getState().settings;
  if (settings.muted) return;
  const text = textOf(input).trim();
  if (!text) return;
  queue.push({ text, rate: options.rate ?? settings.speechRate });
  if (!playing) playNext();
}

/** Speaks several lines one after another (cancelling anything playing). */
export function speakAll(lines: SpeakInput[]): void {
  lines.forEach((line, i) => speak(line, { queue: i > 0 }));
}

export function stopSpeaking(): void {
  cancel();
}

export function isSpeaking(): boolean {
  return playing || (synth()?.speaking ?? false);
}
