import { describe, expect, it } from "vitest";
import { OUT_RATE, cubify, encodeMp3, parseWav } from "../../scripts/audio-utils";
import { narrationLines } from "@/content/narration";
import { strings } from "@/content/strings.es-CL";
import { narrationKey, normalizeLine } from "@/lib/audio/narrationKey";

function wav(samples: Int16Array, rate: number): Buffer {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(v, i * 2));
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

describe("recorded narration", () => {
  it("names each line with a stable key", () => {
    expect(narrationKey("¡Hola!  Soy Cubi ")).toBe(narrationKey("¡Hola! Soy Cubi"));
    expect(narrationKey("a")).not.toBe(narrationKey("b"));
    expect(narrationKey("x")).toMatch(/^[0-9a-f]{8}$/);
    expect(normalizeLine("  a \n b ")).toBe("a b");
  });

  it("collects every spoken line once, without codes or ids", () => {
    const lines = narrationLines();
    expect(new Set(lines).size).toBe(lines.length);
    expect(new Set(lines.map(narrationKey)).size).toBe(lines.length);
    expect(lines).toContain(strings.home.greeting.speech ?? strings.home.greeting.text);
    expect(lines).toContain(strings.session.recharge.speech);
    expect(lines.some((l) => l.includes("¿Te acuerdas?"))).toBe(true);
    expect(lines.some((l) => /;|w\d-l\d/.test(l))).toBe(false);
    expect(lines).not.toContain(strings.parents.title);
  });

  it("trims silence, raises the pitch and encodes a small mp3", () => {
    const rate = 22_050;
    const tone = new Int16Array(rate); // 0.25 s silence, 0.5 s tone, 0.25 s silence
    for (let i = Math.floor(rate / 4); i < Math.floor((rate * 3) / 4); i++)
      tone[i] = Math.round(8000 * Math.sin(i / 5));
    const pcm = parseWav(wav(tone, rate));
    expect(pcm.rate).toBe(rate);
    expect(pcm.samples.length).toBe(rate);
    const out = cubify(pcm, 1.2);
    const seconds = out.length / OUT_RATE;
    // 0.5 s of tone + 2×0.05 s padding, played 1.2× faster.
    expect(seconds).toBeGreaterThan(0.45);
    expect(seconds).toBeLessThan(0.55);
    expect(out[0]).toBe(0);
    const mp3 = encodeMp3(out);
    expect(mp3.length).toBeGreaterThan(500);
    expect(mp3.length).toBeLessThan(10_000);
    expect(() => parseWav(Buffer.from("RIFF0000WAVE"))).toThrow();
  });
});
