"use client";

import { useEffect, useState } from "react";
import { ChestIcon } from "@/components/game/ChestIcon";
import { GemIcon } from "@/components/game/GemIcon";
import { strings } from "@/content/strings.es-CL";
import { COLOR_NAMES } from "@/content/module0/pictures";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { ConfirmButton } from "../ConfirmButton";
import { NumberChoices } from "../NumberChoices";
import type { ActivityProps } from "./types";

/** Store each gem in a labeled box (tap gem, tap box); then answer how many are in one box. */
export function LabelBoxes({ activity, hint, onSubmit }: ActivityProps<"label-boxes">) {
  const { boxes, gems, askBox, choices } = activity.payload;
  const [placement, setPlacement] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string>();
  const [count, setCount] = useState<number>();
  const pending = gems.filter((g) => !placement[g.id]);
  const asking = pending.length === 0;
  const askColor = COLOR_NAMES[boxes.find((b) => b.id === askBox)?.color ?? "red"];
  const question = strings.activity.howMany(askColor);

  useEffect(() => {
    if (asking) speak(question);
  }, [asking, question]);

  const hintGem = hint && !asking ? (selected ?? pending[0]?.id) : undefined;
  const hintBox = hint && selected ? activity.answer.placement[selected] : undefined;

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex min-h-24 flex-wrap justify-center gap-3">
        {pending.map((g) => (
          <button
            key={g.id}
            type="button"
            data-testid={`gem-${g.id}`}
            aria-label={strings.activity.gem(COLOR_NAMES[g.color])}
            onClick={() => {
              playSfx("tap");
              speak(strings.activity.gem(COLOR_NAMES[g.color]));
              setSelected(g.id);
            }}
            className={`flex size-24 items-center justify-center rounded-2xl border-4 bg-paper ${
              selected === g.id
                ? "border-cmd-turn ring-4 ring-cmd-turn/60"
                : hintGem === g.id
                  ? "animate-pulse border-glow ring-8 ring-glow"
                  : "border-ink/60"
            }`}
          >
            <GemIcon color={g.color} size={64} />
          </button>
        ))}
      </div>
      <div className="flex gap-10">
        {boxes.map((b) => {
          const inside = gems.filter((g) => placement[g.id] === b.id);
          return (
            <div
              key={b.id}
              className={`flex min-w-52 flex-col items-center gap-2 rounded-3xl border-4 bg-white/60 p-3 ${
                hintBox === b.id || (hint && asking && askBox === b.id)
                  ? "border-glow ring-8 ring-glow"
                  : asking && askBox === b.id
                    ? "border-cmd-turn"
                    : "border-ink/30"
              }`}
            >
              <button
                type="button"
                data-testid={`box-${b.id}`}
                aria-label={strings.activity.box(COLOR_NAMES[b.color])}
                onClick={() => {
                  speak(strings.activity.box(COLOR_NAMES[b.color]));
                  if (!selected) return;
                  playSfx("pop");
                  setPlacement((p) => ({ ...p, [selected]: b.id }));
                  setSelected(undefined);
                  setCount(undefined);
                }}
              >
                <ChestIcon color={b.color} size={104} />
              </button>
              <span className="flex min-h-10 flex-wrap justify-center gap-1">
                {inside.map((g) => (
                  // Tap a stored gem to take it back out (fix a mistake).
                  <button
                    key={g.id}
                    type="button"
                    data-testid={`stored-${g.id}`}
                    aria-label={strings.activity.gem(COLOR_NAMES[g.color])}
                    onClick={() => {
                      playSfx("tap");
                      setPlacement((p) => {
                        const next = { ...p };
                        delete next[g.id];
                        return next;
                      });
                      setCount(undefined);
                    }}
                    className="flex size-12 items-center justify-center rounded-xl"
                  >
                    <GemIcon color={g.color} size={36} />
                  </button>
                ))}
              </span>
            </div>
          );
        })}
      </div>
      {asking ? (
        <>
          <button
            type="button"
            onClick={() => speak(question)}
            className="text-2xl font-bold text-ink"
          >
            {question}
          </button>
          <NumberChoices
            choices={choices}
            selected={count}
            hintValue={hint ? activity.answer.count : undefined}
            onSelect={setCount}
          />
          {count !== undefined ? (
            <ConfirmButton onClick={() => onSubmit({ placement, count })} />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
