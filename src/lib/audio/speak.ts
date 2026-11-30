import type { Narratable } from "@/content/strings.es-CL";
import { useSaveStore } from "@/lib/store/saveStore";
import { pickSpanishVoice } from "./voice";

export type SpeakInput = Narratable | string;

export interface SpeakOptions {
  /** Queue after the current narration instead of cancelling it. */
  queue?: boolean;
  rate?: number;
}

function textOf(input: SpeakInput): string {
  return typeof input === "string" ? input : (input.speech ?? input.text);
}

function synth(): SpeechSynthesis | undefined {
  return typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis
    : undefined;
}

/**
 * Narration with a single queue: by default a new line cancels the previous one.
 * Uses only the browser's built-in speechSynthesis (no network). Respects global mute.
 */
export function speak(input: SpeakInput, options: SpeakOptions = {}): void {
  const s = synth();
  if (!s) return;
  if (!options.queue) s.cancel();
  const settings = useSaveStore.getState().settings;
  if (settings.muted) return;
  const text = textOf(input).trim();
  if (!text) return;
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = s.getVoices();
  const voice =
    voices.find((v) => settings.voice !== "" && v.voiceURI === settings.voice) ??
    pickSpanishVoice(voices);
  utterance.lang = voice?.lang ?? "es-CL";
  if (voice) utterance.voice = voice;
  utterance.rate = options.rate ?? settings.speechRate;
  s.speak(utterance);
}

/** Speaks several lines one after another (cancelling anything playing). */
export function speakAll(lines: SpeakInput[]): void {
  lines.forEach((line, i) => speak(line, { queue: i > 0 }));
}

export function stopSpeaking(): void {
  synth()?.cancel();
}

export function isSpeaking(): boolean {
  return synth()?.speaking ?? false;
}
