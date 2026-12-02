/** Pure audio helpers for scripts/generate-audio.ts (tested in tests/scripts). */
import { Mp3Encoder } from "@breezystack/lamejs";

export const OUT_RATE = 24_000;
export const BITRATE = 40;

export interface Pcm {
  rate: number;
  samples: Int16Array;
}

/** Reads a 16-bit mono PCM WAV (what Piper writes). */
export function parseWav(buf: Buffer): Pcm {
  let offset = 12;
  let rate = 22_050;
  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") rate = buf.readUInt32LE(offset + 12);
    if (id === "data") {
      const data = buf.subarray(offset + 8, offset + 8 + size);
      const samples = new Int16Array(data.length >> 1);
      for (let i = 0; i < samples.length; i++) samples[i] = data.readInt16LE(i * 2);
      return { rate, samples };
    }
    offset += 8 + size + (size & 1);
  }
  throw new Error("WAV sin datos");
}

/**
 * Trims silence, then resamples so the voice plays `PITCH` times higher at OUT_RATE
 * (the length_scale given to Piper already compensated the tempo).
 */
export function cubify(pcm: Pcm, pitch: number): Int16Array {
  const { samples } = pcm;
  const threshold = 300;
  let start = 0;
  let end = samples.length - 1;
  while (start < end && Math.abs(samples[start]) < threshold) start++;
  while (end > start && Math.abs(samples[end]) < threshold) end--;
  const pad = Math.round(pcm.rate * 0.05);
  start = Math.max(0, start - pad);
  end = Math.min(samples.length - 1, end + pad);
  const step = (pcm.rate * pitch) / OUT_RATE;
  const length = Math.max(1, Math.floor((end - start) / step));
  const out = new Int16Array(length);
  const fade = Math.min(240, length >> 2);
  for (let i = 0; i < length; i++) {
    const pos = start + i * step;
    const i0 = Math.floor(pos);
    const i1 = Math.min(i0 + 1, samples.length - 1);
    let v = samples[i0] + (samples[i1] - samples[i0]) * (pos - i0);
    if (i < fade) v *= i / fade;
    if (i > length - fade) v *= (length - i) / fade;
    out[i] = Math.max(-32768, Math.min(32767, Math.round(v)));
  }
  return out;
}

export function encodeMp3(samples: Int16Array): Buffer {
  const encoder = new Mp3Encoder(1, OUT_RATE, BITRATE);
  const chunks: Uint8Array[] = [];
  for (let i = 0; i < samples.length; i += 1152) {
    const chunk = encoder.encodeBuffer(samples.subarray(i, i + 1152));
    if (chunk.length) chunks.push(new Uint8Array(chunk));
  }
  const tail = encoder.flush();
  if (tail.length) chunks.push(new Uint8Array(tail));
  return Buffer.concat(chunks);
}
