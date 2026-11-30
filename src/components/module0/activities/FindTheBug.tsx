"use client";

import { useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { ConfirmButton } from "../ConfirmButton";
import { PicCard } from "../PicCard";
import { Picture } from "../Picture";
import type { ActivityProps } from "./types";

const STEP_MS = 1100;

/** Watch the steps run (and go wrong), then tap the wrong step and confirm. */
export function FindTheBug({ activity, hint, onSubmit }: ActivityProps<"find-the-bug">) {
  const { steps, outcome } = activity.payload;
  const [current, setCurrent] = useState(-1);
  const [showOutcome, setShowOutcome] = useState(false);
  const [selected, setSelected] = useState<string>();
  const timers = useRef<number[]>([]);

  const play = () => {
    timers.current.forEach(window.clearTimeout);
    setShowOutcome(false);
    timers.current = steps.map((_, i) =>
      window.setTimeout(() => {
        setCurrent(i);
        playSfx("tap");
      }, i * STEP_MS),
    );
    timers.current.push(
      window.setTimeout(() => {
        setCurrent(-1);
        setShowOutcome(true);
        playSfx("boing");
      }, steps.length * STEP_MS),
    );
  };

  useEffect(() => {
    const id = window.setTimeout(play, 2500);
    const pending = timers.current;
    return () => {
      window.clearTimeout(id);
      pending.forEach(window.clearTimeout);
    };
    // Run the animation once when the activity opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {steps.map((s) => (
          <PicCard
            key={s.id}
            pic={s.pic}
            say={s.say}
            testId={`step-${s.id}`}
            state={
              selected === s.id
                ? "selected"
                : steps[current]?.id === s.id
                  ? "done"
                  : hint && s.id === activity.answer
                    ? "hint"
                    : "idle"
            }
            onTap={() => setSelected(s.id)}
          />
        ))}
        <span className="text-4xl font-black text-ink/60" aria-hidden="true">
          →
        </span>
        <div
          className="flex size-28 items-center justify-center rounded-3xl bg-white/60"
          aria-hidden="true"
        >
          {showOutcome ? (
            <span className="animate-pop-in">
              <Picture id={outcome} size={88} />
            </span>
          ) : (
            <span className="text-4xl text-ink/40">?</span>
          )}
        </div>
      </div>
      <div className="flex gap-4">
        <IconButton icon="play" label={strings.activity.replay} showText onClick={play} />
        {selected ? <ConfirmButton onClick={() => onSubmit(selected)} /> : null}
      </div>
    </div>
  );
}
