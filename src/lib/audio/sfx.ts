import { useSaveStore } from "@/lib/store/saveStore";
import { isSpeaking } from "./speak";

/** Sound effects synthesized with Web Audio: no audio files, no network. */
export type SfxName =
  "pop" | "tap" | "success" | "boing" | "magic" | "clap" | "drum" | "bell" | "whistle";

let ctx: AudioContext | undefined;

function context(): AudioContext | undefined {
  if (typeof window === "undefined" || !("AudioContext" in window)) return undefined;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(
  ac: AudioContext,
  out: AudioNode,
  {
    freq,
    to,
    start = 0,
    dur,
    type = "sine",
    gain = 1,
  }: {
    freq: number;
    to?: number;
    start?: number;
    dur: number;
    type?: OscillatorType;
    gain?: number;
  },
) {
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(ac: AudioContext, out: AudioNode, dur: number, band: number) {
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = band;
  src.connect(filter).connect(out);
  src.start();
}

export function playSfx(name: SfxName): void {
  const { muted, sfx } = useSaveStore.getState().settings;
  if (muted || !sfx) return;
  const ac = context();
  if (!ac) return;
  const master = ac.createGain();
  // Effects never cover the narration at full volume.
  master.gain.value = isSpeaking() ? 0.12 : 0.3;
  master.connect(ac.destination);

  switch (name) {
    case "pop":
      return tone(ac, master, { freq: 500, to: 900, dur: 0.09 });
    case "tap":
      return tone(ac, master, { freq: 440, dur: 0.06, type: "triangle", gain: 0.6 });
    case "success":
      [523, 659, 784, 1046].forEach((freq, i) =>
        tone(ac, master, { freq, start: i * 0.09, dur: 0.18, type: "triangle" }),
      );
      return;
    case "boing":
      return tone(ac, master, { freq: 320, to: 110, dur: 0.35, type: "sine" });
    case "magic":
      [988, 1319, 1175, 1568, 1397, 1760, 2093].forEach((freq, i) =>
        tone(ac, master, { freq, start: i * 0.07, dur: 0.25, gain: 0.5 }),
      );
      return;
    case "clap":
      return noise(ac, master, 0.12, 1500);
    case "drum":
      return tone(ac, master, { freq: 160, to: 45, dur: 0.25 });
    case "bell":
      tone(ac, master, { freq: 880, dur: 0.8, gain: 0.6 });
      return tone(ac, master, { freq: 1760, dur: 0.5, gain: 0.25 });
    case "whistle":
      return tone(ac, master, { freq: 1100, to: 1500, dur: 0.3 });
  }
}
