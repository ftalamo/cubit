/**
 * Stable file name for a spoken line: FNV-1a (32-bit) of the normalized text, in hex.
 * Shared by the game (to find a recorded clip) and scripts/generate-audio.ts (to name it).
 */
export function normalizeLine(text: string): string {
  return text.normalize("NFC").replace(/\s+/g, " ").trim();
}

export function narrationKey(text: string): string {
  const s = normalizeLine(text);
  let hash = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}
