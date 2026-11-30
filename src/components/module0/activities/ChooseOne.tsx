"use client";

import { useState } from "react";
import { ConfirmButton } from "../ConfirmButton";
import { PicCard } from "../PicCard";
import { Picture } from "../Picture";
import type { ActivityProps } from "./types";

/** Tap an option to hear it, then confirm. */
export function ChooseOne({ activity, hint, onSubmit }: ActivityProps<"choose-one">) {
  const [selected, setSelected] = useState<string>();
  const { scene, options } = activity.payload;
  return (
    <div className="flex w-full flex-col items-center gap-6">
      {scene ? (
        <div className="rounded-3xl bg-white/50 p-4" aria-hidden="true">
          <Picture id={scene} size={110} />
        </div>
      ) : null}
      <div className="flex flex-wrap justify-center gap-5">
        {options.map((o) => (
          <PicCard
            key={o.id}
            pic={o.pic}
            say={o.say}
            size={88}
            testId={`option-${o.id}`}
            state={
              selected === o.id ? "selected" : hint && activity.answer === o.id ? "hint" : "idle"
            }
            onTap={() => setSelected(o.id)}
          />
        ))}
      </div>
      {selected ? (
        <ConfirmButton
          onClick={() => onSubmit(selected)}
          pulse={hint && selected === activity.answer}
        />
      ) : null}
    </div>
  );
}
