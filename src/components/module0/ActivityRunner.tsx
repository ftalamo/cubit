"use client";

import { useLayoutEffect, useState } from "react";
import { evaluate } from "@/core/activities/evaluate";
import type { Activity } from "@/core/activities/types";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { ActivityView } from "./ActivityView";
import { CubiActor } from "./CubiActor";

export const REVEAL_AFTER_ATTEMPTS = 2;
/** Activities that already show Cubi acting in the middle of the screen. */
const OWN_CUBI = new Set<Activity["type"]>(["tap-command", "counter"]);
const SUCCESS_MS = 2600;

type Phase = "playing" | "oops" | "success";

/**
 * Runs one activity: intro narration, evaluation, friendly retries and, after 2 misses,
 * hint mode that highlights the right answer so the child repeats it. Never blocks.
 */
export function ActivityRunner({
  activity,
  onComplete,
  listenKey,
}: {
  activity: Activity;
  onComplete: () => void;
  /** Changes when the child taps "listen again". */
  listenKey: number;
}) {
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<Phase>("playing");
  const hint = misses >= REVEAL_AFTER_ATTEMPTS;

  // Layout effect: runs before the activity's own effects, so lines they queue play after the intro.
  useLayoutEffect(() => {
    speak(hint ? activity.narration.reveal : activity.narration.intro);
  }, [activity, listenKey, hint]);

  const submit = (given: unknown) => {
    if (phase !== "playing") return;
    if (evaluate(activity, given).correct) {
      setPhase("success");
      playSfx("success");
      speak(activity.narration.success);
      window.setTimeout(onComplete, SUCCESS_MS);
      return;
    }
    playSfx("boing");
    setPhase("oops");
    const nextMisses = misses + 1;
    if (nextMisses < REVEAL_AFTER_ATTEMPTS) speak(activity.narration.retry);
    window.setTimeout(() => {
      setMisses(nextMisses);
      setPhase("playing");
    }, 1800);
  };

  return (
    <div
      className="flex w-full flex-1 items-center gap-6 px-6 pb-6"
      data-testid={`activity-${activity.id}`}
    >
      <aside
        className={`flex w-36 shrink-0 flex-col items-center self-start pt-6 ${
          OWN_CUBI.has(activity.type) && phase === "playing" ? "invisible" : ""
        }`}
      >
        <CubiActor
          expression={
            phase === "success"
              ? "celebrating"
              : phase === "oops"
                ? "dizzy"
                : hint
                  ? "thinking"
                  : "happy"
          }
          move={phase === "success" ? "jump" : phase === "oops" ? "wave" : null}
          moveKey={misses}
          size={128}
        />
      </aside>
      <section
        className={`flex flex-1 items-center justify-center pr-36 ${phase === "oops" ? "animate-shake" : ""} ${phase === "success" ? "pointer-events-none" : ""}`}
      >
        {/* Remount on each attempt so the child starts fresh. */}
        <ActivityView
          key={`${activity.id}-${misses}`}
          activity={activity}
          hint={hint}
          onSubmit={submit}
        />
      </section>
    </div>
  );
}
