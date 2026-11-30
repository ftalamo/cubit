import type { Narratable } from "@/content/strings.es-CL";
import { pickSpanishVoice } from "./voice";

/**
 * Phase 0 minimal narration: speaks one entry, cancelling whatever was playing (single queue).
 * Phase 2A replaces this with the full audio module (queue, sfx, MP3 fallback).
 * Uses only the browser's built-in speechSynthesis — no network calls.
 */
export function speak(entry: Narratable, rate = 0.9): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(entry.speech ?? entry.text);
  const voice = pickSpanishVoice(synth.getVoices());
  utterance.lang = voice?.lang ?? "es-CL";
  if (voice) utterance.voice = voice;
  utterance.rate = rate;
  synth.speak(utterance);
}
