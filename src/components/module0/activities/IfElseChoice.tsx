"use client";

import { useEffect, useState } from "react";
import { NumberBadge } from "@/components/ui/NumberBadge";
import { speak } from "@/lib/audio/speak";
import { ConfirmButton } from "../ConfirmButton";
import { PicCard } from "../PicCard";
import { pictureSay } from "../Picture";
import type { ActivityProps } from "./types";

/** One situation at a time: choose the action, confirm, next situation. */
export function IfElseChoice({ activity, hint, onSubmit }: ActivityProps<"if-else-choice">) {
  const { options, rounds } = activity.payload;
  const [choices, setChoices] = useState<string[]>([]);
  const [selected, setSelected] = useState<string>();
  const round = rounds[choices.length];

  useEffect(() => {
    if (round && choices.length > 0) speak(round.say ?? pictureSay(round.pic));
  }, [round, choices.length]);

  if (!round) return null;
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex items-center gap-3" aria-hidden="true">
        {rounds.map((r, i) => (
          <NumberBadge
            key={r.id}
            value={i + 1}
            color={i === choices.length ? "#3a7bd5" : "#9aa3ad"}
          />
        ))}
      </div>
      <PicCard pic={round.pic} say={round.say} size={120} testId="situation" />
      <div className="flex flex-wrap justify-center gap-5">
        {options.map((o) => (
          <PicCard
            key={o.id}
            pic={o.pic}
            say={o.say}
            size={80}
            testId={`option-${o.id}`}
            state={
              selected === o.id
                ? "selected"
                : hint && activity.answer[choices.length] === o.id
                  ? "hint"
                  : "idle"
            }
            onTap={() => setSelected(o.id)}
          />
        ))}
      </div>
      {selected ? (
        <ConfirmButton
          onClick={() => {
            const next = [...choices, selected];
            setSelected(undefined);
            if (next.length === rounds.length) onSubmit(next);
            else setChoices(next);
          }}
        />
      ) : (
        <div className="h-16" aria-hidden="true" />
      )}
    </div>
  );
}
