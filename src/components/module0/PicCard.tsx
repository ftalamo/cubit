"use client";

import type { ReactNode } from "react";
import { speak } from "@/lib/audio/speak";
import { playSfx } from "@/lib/audio/sfx";
import { Picture, pictureSay } from "./Picture";

export type CardState = "idle" | "selected" | "hint" | "done" | "dim";

const STATE_CLASSES: Record<CardState, string> = {
  idle: "border-ink/70 bg-paper",
  selected: "border-cmd-turn bg-sky-bottom ring-4 ring-cmd-turn/60",
  hint: "border-glow bg-paper ring-8 ring-glow animate-pulse",
  done: "border-cmd-move bg-[#e8f8e8]",
  dim: "border-ink/30 bg-paper/60 opacity-50",
};

export interface PicCardProps {
  pic: string;
  /** Text spoken on tap (defaults to the picture's narration). */
  say?: string;
  onTap?: () => void;
  state?: CardState;
  size?: number;
  /** Show the support text under the picture. */
  showLabel?: boolean;
  badge?: ReactNode;
  disabled?: boolean;
  testId?: string;
}

/** Big tappable picture card: narrates on tap, ≥ 64 px, never depends on reading. */
export function PicCard({
  pic,
  say,
  onTap,
  state = "idle",
  size = 72,
  showLabel = true,
  badge,
  disabled,
  testId,
}: PicCardProps) {
  const text = say ?? pictureSay(pic);
  return (
    <button
      type="button"
      data-testid={testId}
      data-state={state}
      aria-label={text}
      disabled={disabled}
      onClick={() => {
        playSfx("tap");
        speak(text);
        onTap?.();
      }}
      className={`relative flex min-h-16 min-w-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-4 p-2 shadow-[0_5px_0_0_rgba(19,41,61,0.25)] transition-transform duration-100 select-none active:translate-y-1 disabled:cursor-default ${STATE_CLASSES[state]}`}
    >
      <Picture id={pic} size={size} />
      {showLabel ? (
        <span className="max-w-32 text-center text-sm leading-tight font-bold text-ink">
          {text}
        </span>
      ) : null}
      {badge ? <span className="absolute -top-3 -left-3">{badge}</span> : null}
    </button>
  );
}
