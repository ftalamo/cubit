"use client";

import { SequencePicker } from "../SequencePicker";
import type { ActivityProps } from "./types";

export function OrderCards({ activity, hint, onSubmit }: ActivityProps<"order-cards">) {
  return (
    <SequencePicker
      cards={activity.payload.cards}
      answer={activity.answer}
      hint={hint}
      onDone={onSubmit}
    />
  );
}
