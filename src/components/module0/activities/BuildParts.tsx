"use client";

import { Picture } from "../Picture";
import { SequencePicker } from "../SequencePicker";
import type { ActivityProps } from "./types";

/** Build an object part by part: the stack grows from the bottom. */
export function BuildParts({ activity, hint, onSubmit }: ActivityProps<"build-parts">) {
  return (
    <div className="flex items-center gap-8">
      <div
        className="flex flex-col items-center gap-2 rounded-3xl bg-white/50 p-4"
        aria-hidden="true"
      >
        <Picture id={activity.payload.result} size={96} />
      </div>
      <SequencePicker
        cards={activity.payload.parts}
        answer={activity.answer}
        hint={hint}
        onDone={onSubmit}
        layout="stack"
      />
    </div>
  );
}
