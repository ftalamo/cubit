"use client";

import { useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { ConfirmButton } from "../ConfirmButton";
import { PicCard } from "../PicCard";
import { Picture } from "../Picture";
import type { ActivityProps } from "./types";

/**
 * 1) Tap steps in order to store them in a magic button.
 * 2) Press the magic button once per spot: each press runs the whole recipe.
 */
export function NameARecipe({ activity, hint, onSubmit }: ActivityProps<"name-a-recipe">) {
  const { steps, spots, result } = activity.payload;
  const [recipe, setRecipe] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [uses, setUses] = useState(0);
  const byId = new Map(steps.map((s) => [s.id, s]));
  const answer = activity.answer;
  const prefixOk = recipe.every((id, i) => id === answer.steps[i]);
  const nextHint = hint && !saved && prefixOk ? answer.steps[recipe.length] : undefined;

  if (!saved) {
    return (
      <div className="flex w-full flex-col items-center gap-6">
        <div className="flex flex-wrap justify-center gap-4">
          {steps
            .filter((s) => !recipe.includes(s.id))
            .map((s) => (
              <PicCard
                key={s.id}
                pic={s.pic}
                say={s.say}
                testId={`step-${s.id}`}
                state={nextHint === s.id ? "hint" : "idle"}
                onTap={() => {
                  playSfx("pop");
                  setRecipe((r) => [...r, s.id]);
                }}
              />
            ))}
        </div>
        <div className="flex min-h-28 items-center gap-2 rounded-3xl border-4 border-dashed border-cmd-repeat bg-white/60 px-4">
          <span className="text-cmd-repeat" aria-hidden="true">
            <PixelIcon name="sparkle" size={40} />
          </span>
          {recipe.map((id) => (
            <PicCard
              key={id}
              pic={byId.get(id)?.pic ?? id}
              size={48}
              showLabel={false}
              state="done"
              testId={`recipe-${id}`}
              onTap={() => setRecipe((r) => r.filter((x) => x !== id))}
            />
          ))}
        </div>
        {recipe.length > 0 ? (
          <IconButton
            icon="sparkle"
            label={strings.activity.saveRecipe}
            showText
            tone="glow"
            testId="save-recipe"
            pulse={hint && prefixOk && recipe.length === answer.steps.length}
            onClick={() => {
              // A wrong recipe is rejected right away: it must not "work" in the next step.
              const correct =
                recipe.length === answer.steps.length &&
                recipe.every((id, i) => id === answer.steps[i]);
              if (!correct) {
                onSubmit({ steps: recipe, uses: 0 });
                return;
              }
              playSfx("magic");
              setSaved(true);
              window.setTimeout(() => speak(strings.activity.recipeSpots), 800);
            }}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex gap-8">
        {Array.from({ length: spots }, (_, i) => (
          <div
            key={i}
            aria-label={strings.activity.spot(i + 1)}
            className="flex size-32 items-center justify-center rounded-full border-4 border-dirt-dark bg-dirt/70"
          >
            {i < uses ? (
              <span className="animate-pop-in">
                <Picture id={result} size={96} />
              </span>
            ) : null}
          </div>
        ))}
      </div>
      <button
        type="button"
        data-testid="magic-button"
        aria-label={strings.activity.useRecipe.text}
        // One press per spot: no extra presses that would silently spoil the answer.
        disabled={uses >= spots}
        onClick={() => {
          playSfx("magic");
          speak(strings.activity.useRecipe);
          setUses((u) => u + 1);
        }}
        className={`flex min-h-24 items-center gap-3 rounded-3xl border-4 border-ink/80 bg-cmd-repeat px-6 text-white shadow-[0_6px_0_0_rgba(19,41,61,0.35)] active:translate-y-1 disabled:opacity-50 ${
          hint && uses < answer.uses ? "animate-pulse ring-8 ring-glow" : ""
        }`}
      >
        <PixelIcon name="sparkle" size={40} />
        {recipe.map((id) => (
          <Picture key={id} id={byId.get(id)?.pic ?? id} size={40} />
        ))}
      </button>
      {uses === spots ? (
        <ConfirmButton
          onClick={() => onSubmit({ steps: recipe, uses })}
          pulse={hint && uses === answer.uses}
        />
      ) : null}
    </div>
  );
}
