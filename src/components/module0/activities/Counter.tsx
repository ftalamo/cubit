"use client";

import { useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { CubiActor } from "../CubiActor";
import { ConfirmButton } from "../ConfirmButton";
import { Picture } from "../Picture";
import type { ActivityProps } from "./types";

const EVENT_MS = 1800;

/** Cubi picks things up one by one; the child taps +1 for each counted thing. */
export function Counter({ activity, hint, onSubmit }: ActivityProps<"counter">) {
  const { events, counted } = activity.payload;
  const [current, setCurrent] = useState(-1);
  const [finished, setFinished] = useState(false);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const timers = useRef<number[]>([]);

  /** Plays the sequence. Only "watch again" resets the counter: taps are never lost. */
  const play = (resetCount: boolean) => {
    timers.current.forEach(window.clearTimeout);
    if (resetCount) setCount(0);
    setStarted(true);
    setFinished(false);
    timers.current = events.map((_, i) =>
      window.setTimeout(() => {
        setCurrent(i);
        playSfx("pop");
      }, i * EVENT_MS),
    );
    timers.current.push(
      window.setTimeout(() => {
        setCurrent(-1);
        setFinished(true);
      }, events.length * EVENT_MS),
    );
  };

  useEffect(() => {
    const id = window.setTimeout(() => play(false), 1500);
    const pending = timers.current;
    return () => {
      window.clearTimeout(id);
      pending.forEach(window.clearTimeout);
    };
    // Start the sequence once when the activity opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showing = events[current];
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex items-end gap-6">
        <CubiActor expression={showing ? "happy" : "thinking"} size={120} />
        <div
          className="flex size-36 items-center justify-center rounded-3xl bg-white/60"
          data-testid="counter-event"
          data-index={current}
          data-pic={showing ?? ""}
        >
          {showing ? (
            <span key={current} className="animate-pop-in">
              <Picture id={showing} size={100} />
            </span>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-6">
        <button
          type="button"
          data-testid="plus-one"
          aria-label={strings.activity.plusOne.text}
          // Counting starts when Cubi starts picking things up.
          disabled={!started}
          onClick={() => {
            playSfx("pop");
            speak(strings.activity.number(count + 1));
            setCount((c) => c + 1);
          }}
          className={`flex size-28 items-center justify-center rounded-full border-4 border-ink/80 bg-cmd-move text-white shadow-[0_6px_0_0_rgba(19,41,61,0.35)] active:translate-y-1 disabled:opacity-40 ${
            hint && showing === counted ? "animate-pulse ring-8 ring-glow" : ""
          }`}
        >
          <PixelIcon name="plus" size={56} />
        </button>
        <span
          data-testid="count"
          className="flex size-28 items-center justify-center rounded-3xl border-4 border-ink/60 bg-paper text-6xl font-black text-ink"
        >
          {count}
        </span>
      </div>
      <div className="flex gap-4">
        {finished ? (
          <IconButton
            icon="replay"
            label={strings.activity.replay}
            showText
            onClick={() => play(true)}
          />
        ) : null}
        {finished ? <ConfirmButton onClick={() => onSubmit(count)} /> : null}
      </div>
    </div>
  );
}
