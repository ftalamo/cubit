/** Minimal shape of a SpeechSynthesisVoice, so selection can be tested without a browser. */
export interface VoiceLike {
  lang: string;
  name: string;
  localService?: boolean;
}

/** Preference order from docs/04-UX-DESIGN.md: es-CL → es-419 / es-MX / es-US → es-ES → any "es". */
const PREFERRED_LANGS = ["es-cl", "es-419", "es-mx", "es-us", "es-es"];

export function pickSpanishVoice<V extends VoiceLike>(voices: readonly V[]): V | undefined {
  const norm = (lang: string) => lang.toLowerCase().replace("_", "-");
  // Prefer voices that work offline (local), then follow language preference.
  const ranked = [...voices].sort((a, b) => Number(!!b.localService) - Number(!!a.localService));
  for (const lang of PREFERRED_LANGS) {
    const match = ranked.find((v) => norm(v.lang) === lang);
    if (match) return match;
  }
  return ranked.find((v) => norm(v.lang).startsWith("es"));
}
