"use client";

import type { Narratable } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { PixelIcon, type IconName } from "./PixelIcon";

export interface IconButtonProps {
  icon: IconName;
  label: Narratable;
  onClick?: () => void;
  /** Narrate the label on tap (default true). */
  narrate?: boolean;
  tone?: "light" | "green" | "glow";
  showText?: boolean;
  disabled?: boolean;
  testId?: string;
  pulse?: boolean;
}

const TONES = {
  light: "bg-paper text-ink border-ink/70",
  green: "bg-cmd-move text-white border-ink/80",
  glow: "bg-glow text-ink border-ink/80",
} as const;

/** Round 64 px icon button for the chrome; narrates its label when tapped. */
export function IconButton({
  icon,
  label,
  onClick,
  narrate = true,
  tone = "light",
  showText = false,
  disabled,
  testId,
  pulse,
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label.text}
      data-testid={testId}
      disabled={disabled}
      onClick={() => {
        playSfx("tap");
        if (narrate) speak(label);
        onClick?.();
      }}
      className={`flex min-h-16 min-w-16 cursor-pointer items-center justify-center gap-2 rounded-2xl border-4 px-3 font-extrabold shadow-[0_5px_0_0_rgba(19,41,61,0.3)] active:translate-y-1 disabled:opacity-40 ${TONES[tone]} ${pulse ? "animate-pulse ring-8 ring-glow" : ""}`}
    >
      <PixelIcon name={icon} size={32} />
      {showText ? <span className="text-xl">{label.text}</span> : null}
    </button>
  );
}
