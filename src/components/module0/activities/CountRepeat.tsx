"use client";

import { useState } from "react";
import { ConfirmButton } from "../ConfirmButton";
import { NumberChoices } from "../NumberChoices";
import { Picture } from "../Picture";
import type { ActivityProps } from "./types";

/** How many times does the unit repeat? In hint mode each repetition is boxed. */
export function CountRepeat({ activity, hint, onSubmit }: ActivityProps<"count-repeat">) {
  const { row, unit, choices } = activity.payload;
  const [selected, setSelected] = useState<number>();
  const groups = Array.from({ length: Math.ceil(row.length / unit.length) }, (_, g) =>
    row.slice(g * unit.length, (g + 1) * unit.length),
  );
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-3xl bg-white/50 p-4">
        {groups.map((group, g) => (
          <div
            key={g}
            className={`flex gap-1 rounded-2xl p-1 ${hint ? "border-4 border-glow bg-glow/20" : "border-4 border-transparent"}`}
          >
            {group.map((pic, i) => (
              <Picture key={i} id={pic} size={64} />
            ))}
          </div>
        ))}
      </div>
      <NumberChoices
        choices={choices}
        selected={selected}
        hintValue={hint ? activity.answer : undefined}
        onSelect={setSelected}
      />
      {selected !== undefined ? <ConfirmButton onClick={() => onSubmit(selected)} /> : null}
    </div>
  );
}
