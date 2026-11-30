"use client";

import { useState } from "react";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { ConfirmButton } from "../ConfirmButton";
import { PicCard } from "../PicCard";
import type { ActivityProps } from "./types";

/** Tap the wrong step, then tap the card that should replace it, then confirm. */
export function FixSequence({ activity, hint, onSubmit }: ActivityProps<"fix-sequence">) {
  const { steps, options } = activity.payload;
  const [stepId, setStepId] = useState<string>();
  const [optionId, setOptionId] = useState<string>();
  const replacement = options.find((o) => o.id === optionId);

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {steps.map((s) => {
          const replaced = s.id === stepId && replacement;
          return (
            <PicCard
              key={s.id}
              pic={replaced ? replacement.pic : s.pic}
              say={replaced ? replacement.say : s.say}
              testId={`step-${s.id}`}
              state={
                s.id === stepId
                  ? replaced
                    ? "done"
                    : "selected"
                  : hint && !stepId && s.id === activity.answer.stepId
                    ? "hint"
                    : "idle"
              }
              onTap={() => {
                setStepId(s.id);
                setOptionId(undefined);
                window.setTimeout(() => speak(strings.activity.pickReplacement), 700);
              }}
            />
          );
        })}
      </div>
      <div className={`flex gap-5 rounded-3xl bg-white/50 p-4 ${stepId ? "" : "opacity-40"}`}>
        {options.map((o) => (
          <PicCard
            key={o.id}
            pic={o.pic}
            say={o.say}
            testId={`option-${o.id}`}
            disabled={!stepId}
            state={
              optionId === o.id
                ? "selected"
                : hint && stepId === activity.answer.stepId && o.id === activity.answer.optionId
                  ? "hint"
                  : "idle"
            }
            onTap={() => {
              playSfx("pop");
              setOptionId(o.id);
            }}
          />
        ))}
      </div>
      {stepId && optionId ? <ConfirmButton onClick={() => onSubmit({ stepId, optionId })} /> : null}
    </div>
  );
}
