"use client";

import { useState } from "react";
import { ConfirmButton } from "../ConfirmButton";
import { PicCard } from "../PicCard";
import { Picture } from "../Picture";
import type { ActivityProps } from "./types";

/** Fill the blanks at the end of a repeating row. Tap a filled blank to empty it. */
export function PatternComplete({ activity, hint, onSubmit }: ActivityProps<"pattern-complete">) {
  const { row, options } = activity.payload;
  const blanks = row.filter((p) => p === null).length;
  const [filled, setFilled] = useState<string[]>([]);
  const firstWrong = filled.findIndex((p, i) => p !== activity.answer[i]);
  const nextHint = hint && firstWrong === -1 ? activity.answer[filled.length] : undefined;

  // Position of each blank among the blanks (or -1 for fixed pictures).
  const blankIndexes = row.map((pic, i) =>
    pic === null ? row.slice(0, i).filter((p) => p === null).length : -1,
  );
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl bg-white/50 p-4">
        {row.map((pic, i) => {
          if (pic !== null) {
            return (
              <div key={i} className="rounded-xl p-1">
                <Picture id={pic} size={72} />
              </div>
            );
          }
          const index = blankIndexes[i] ?? 0;
          const value = filled[index];
          return value ? (
            <PicCard
              key={i}
              pic={value}
              size={64}
              showLabel={false}
              testId={`blank-${index}`}
              state={hint && index === firstWrong ? "hint" : "done"}
              onTap={() => setFilled((f) => f.slice(0, index))}
            />
          ) : (
            <div
              key={i}
              data-testid={`blank-${index}`}
              className={`size-[88px] rounded-2xl border-4 border-dashed ${index === filled.length ? "border-cmd-turn bg-white/70" : "border-ink/30"}`}
            />
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-5">
        {options.map((pic) => (
          <PicCard
            key={pic}
            pic={pic}
            size={72}
            testId={`option-${pic}`}
            disabled={filled.length >= blanks}
            state={nextHint === pic ? "hint" : "idle"}
            onTap={() => setFilled((f) => (f.length < blanks ? [...f, pic] : f))}
          />
        ))}
      </div>
      {filled.length === blanks ? (
        <ConfirmButton onClick={() => onSubmit(filled)} pulse={hint && firstWrong === -1} />
      ) : null}
    </div>
  );
}
