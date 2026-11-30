"use client";

import { useState } from "react";
import { NumberBadge } from "@/components/ui/NumberBadge";
import type { Card } from "@/core/activities/types";
import { playSfx } from "@/lib/audio/sfx";
import { ConfirmButton } from "./ConfirmButton";
import { PicCard } from "./PicCard";

export interface SequencePickerProps {
  cards: Card[];
  /** Correct order, used only to show hints. */
  answer: string[];
  hint: boolean;
  onDone: (order: string[]) => void;
  /** "row": numbered slots left to right; "stack": builds upwards like a tower. */
  layout?: "row" | "stack";
}

/** Tap cards to place them in order; tap a placed card to take it back. */
export function SequencePicker({
  cards,
  answer,
  hint,
  onDone,
  layout = "row",
}: SequencePickerProps) {
  const [placed, setPlaced] = useState<string[]>([]);
  const byId = new Map(cards.map((c) => [c.id, c]));
  const remaining = cards.filter((c) => !placed.includes(c.id));
  const firstWrong = placed.findIndex((id, i) => id !== answer[i]);
  const nextHint = hint && firstWrong === -1 ? answer[placed.length] : undefined;
  const complete = placed.length === cards.length;

  const slots = cards.map((_, i) => {
    const id = placed[i];
    const card = id ? byId.get(id) : undefined;
    return (
      <div key={i} className="flex flex-col items-center gap-1">
        {card ? (
          <PicCard
            pic={card.pic}
            say={card.say}
            testId={`slot-${i}`}
            state={hint && i === firstWrong ? "hint" : "done"}
            badge={<NumberBadge value={i + 1} />}
            onTap={() => setPlaced((p) => p.filter((x) => x !== id))}
          />
        ) : (
          <div
            data-testid={`slot-${i}`}
            className="relative flex h-[124px] w-[104px] items-center justify-center rounded-2xl border-4 border-dashed border-ink/40 bg-white/40"
          >
            <span className="absolute -top-3 -left-3">
              <NumberBadge value={i + 1} color="#9aa3ad" />
            </span>
          </div>
        )}
      </div>
    );
  });

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        className={
          layout === "row"
            ? "flex flex-wrap items-center justify-center gap-4"
            : "flex flex-col-reverse items-center gap-2"
        }
      >
        {slots}
      </div>
      <div className="flex min-h-[132px] flex-wrap items-center justify-center gap-4 rounded-3xl bg-white/40 p-3">
        {remaining.map((card) => (
          <PicCard
            key={card.id}
            pic={card.pic}
            say={card.say}
            testId={`card-${card.id}`}
            state={nextHint === card.id ? "hint" : "idle"}
            onTap={() => {
              playSfx("pop");
              setPlaced((p) => [...p, card.id]);
            }}
          />
        ))}
      </div>
      {complete ? (
        <ConfirmButton onClick={() => onDone(placed)} pulse={hint && firstWrong === -1} />
      ) : null}
    </div>
  );
}
