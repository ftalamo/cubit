"use client";

import { useState } from "react";
import { NumberBadge } from "@/components/ui/NumberBadge";
import { playSfx } from "@/lib/audio/sfx";
import { ConfirmButton } from "../ConfirmButton";
import { PicCard } from "../PicCard";
import type { ActivityProps } from "./types";

const PAIR_COLORS = ["#e5484d", "#3a7bd5", "#2fb36b", "#8e5cc8"];

/** Tap a "when" on the left, then its "then" on the right. Pairs get the same numbered badge. */
export function MatchPairs({ activity, hint, onSubmit }: ActivityProps<"match-pairs">) {
  const { whens, thens } = activity.payload;
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string>();
  const pairIndex = (whenId: string) => whens.findIndex((w) => w.id === whenId);
  const thenOwner = (thenId: string) => Object.keys(pairs).find((w) => pairs[w] === thenId);

  const hintWhen = hint ? (selected ?? whens.find((w) => !pairs[w.id])?.id) : undefined;
  const hintThen = hint && selected ? activity.answer[selected] : undefined;

  const badge = (whenId: string | undefined) =>
    whenId ? (
      <NumberBadge
        value={pairIndex(whenId) + 1}
        color={PAIR_COLORS[pairIndex(whenId) % PAIR_COLORS.length]}
      />
    ) : undefined;

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full justify-center gap-16">
        <div className="flex flex-col gap-4">
          {whens.map((w) => (
            <PicCard
              key={w.id}
              pic={w.pic}
              say={w.say}
              testId={`when-${w.id}`}
              badge={pairs[w.id] ? badge(w.id) : undefined}
              state={
                selected === w.id
                  ? "selected"
                  : hintWhen === w.id
                    ? "hint"
                    : pairs[w.id]
                      ? "done"
                      : "idle"
              }
              onTap={() => {
                if (pairs[w.id]) {
                  setPairs((p) => {
                    const next = { ...p };
                    delete next[w.id];
                    return next;
                  });
                }
                setSelected(w.id);
              }}
            />
          ))}
        </div>
        <div className="flex flex-col gap-4">
          {thens.map((t) => {
            const owner = thenOwner(t.id);
            return (
              <PicCard
                key={t.id}
                pic={t.pic}
                say={t.say}
                testId={`then-${t.id}`}
                badge={badge(owner)}
                state={hintThen === t.id ? "hint" : owner ? "done" : "idle"}
                onTap={() => {
                  if (!selected) return;
                  playSfx("pop");
                  setPairs((p) => {
                    const next = { ...p };
                    for (const w of Object.keys(next)) if (next[w] === t.id) delete next[w];
                    next[selected] = t.id;
                    return next;
                  });
                  setSelected(undefined);
                }}
              />
            );
          })}
        </div>
      </div>
      {Object.keys(pairs).length === whens.length ? (
        <ConfirmButton onClick={() => onSubmit(pairs)} />
      ) : null}
    </div>
  );
}
