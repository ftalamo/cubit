"use client";

import { useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { PixelIcon } from "@/components/ui/PixelIcon";
import type { SoundId } from "@/core/activities/types";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import type { ActivityProps } from "./types";

const SOUND_EMOJI: Record<SoundId, string> = { clap: "👏", drum: "🥁", bell: "🔔", whistle: "🎶" };
const BEAT_MS = 650;

/** Listen to a rhythm, then repeat it with the sound buttons. Submits when complete. */
export function PatternSound({ activity, hint, onSubmit }: ActivityProps<"pattern-sound">) {
  const { sounds, rhythm } = activity.payload;
  const [taps, setTaps] = useState<SoundId[]>([]);
  const [playing, setPlaying] = useState<number>(-1);
  const timers = useRef<number[]>([]);

  const play = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = rhythm.map((sound, i) =>
      window.setTimeout(
        () => {
          setPlaying(i);
          playSfx(sound);
        },
        400 + i * BEAT_MS,
      ),
    );
    timers.current.push(window.setTimeout(() => setPlaying(-1), 400 + rhythm.length * BEAT_MS));
  };

  useEffect(() => {
    const id = window.setTimeout(play, 2600);
    const pending = timers.current;
    return () => {
      window.clearTimeout(id);
      pending.forEach(window.clearTimeout);
    };
    // Play once when the activity opens (after the intro).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tap = (sound: SoundId) => {
    playSfx(sound);
    const next = [...taps, sound];
    setTaps(next);
    if (next.length === rhythm.length) window.setTimeout(() => onSubmit(next), 500);
  };

  const nextHint = hint ? rhythm[taps.length] : undefined;

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex items-center gap-4" aria-hidden="true">
        {rhythm.map((sound, i) => (
          <span
            key={i}
            className={`flex size-16 items-center justify-center rounded-full border-4 text-3xl transition-transform ${
              playing === i ? "scale-125 border-glow bg-glow" : "border-ink/30 bg-white/60"
            }`}
          >
            {i < taps.length
              ? SOUND_EMOJI[taps[i] as SoundId]
              : playing === i
                ? SOUND_EMOJI[sound]
                : "•"}
          </span>
        ))}
      </div>
      <IconButton icon="play" label={strings.activity.listenRhythm} showText onClick={play} />
      <div className="flex gap-6">
        {sounds.map((sound) => (
          <button
            key={sound}
            type="button"
            data-testid={`sound-${sound}`}
            aria-label={strings.activity.sounds[sound]}
            disabled={taps.length >= rhythm.length}
            onClick={() => tap(sound)}
            className={`flex size-28 flex-col items-center justify-center rounded-3xl border-4 border-ink/70 bg-paper text-5xl shadow-[0_6px_0_0_rgba(19,41,61,0.3)] active:translate-y-1 ${
              nextHint === sound ? "animate-pulse ring-8 ring-glow" : ""
            }`}
          >
            <span aria-hidden="true">{SOUND_EMOJI[sound]}</span>
            <span className="text-sm font-bold">{strings.activity.sounds[sound]}</span>
          </button>
        ))}
        <button
          type="button"
          aria-label={strings.station.clear.text}
          onClick={() => setTaps([])}
          className="flex size-20 items-center justify-center self-center rounded-2xl border-4 border-ink/50 bg-white/70 text-ink"
        >
          <PixelIcon name="erase" size={36} />
        </button>
      </div>
    </div>
  );
}
