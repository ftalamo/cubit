"use client";

import type { CSSProperties, Ref } from "react";
import { PixelIcon, type IconName } from "@/components/ui/PixelIcon";
import { commands, type AvailableCommandId, type CommandColor } from "@/content/commands";

const COLORS: Record<CommandColor, string> = {
  move: "bg-cmd-move text-white",
  turn: "bg-cmd-turn text-white",
  collect: "bg-cmd-collect text-ink",
  mine: "bg-cmd-mine text-white",
  place: "bg-cmd-place text-white",
  repeat: "bg-cmd-repeat text-white",
  if: "bg-cmd-if text-white",
};

export interface IconChipProps {
  command: AvailableCommandId;
  size?: number;
  /** Currently executing (highlighted while Cubi runs). */
  active?: boolean;
  /** Suggested by a hint. */
  hint?: boolean;
  dragging?: boolean;
  onTap?: () => void;
  testId?: string;
  innerRef?: Ref<HTMLButtonElement>;
  style?: CSSProperties;
  dragProps?: Record<string, unknown>;
  disabled?: boolean;
}

/** A command chip: big icon on its command color. Never depends on color alone (distinct icons). */
export function IconChip({
  command,
  size = 72,
  active,
  hint,
  dragging,
  onTap,
  testId,
  innerRef,
  style,
  dragProps,
  disabled,
}: IconChipProps) {
  const def = commands[command];
  return (
    <button
      ref={innerRef}
      type="button"
      data-testid={testId}
      data-command={command}
      data-active={active || undefined}
      aria-label={def.narration.text}
      disabled={disabled}
      onClick={onTap}
      style={{ width: size, height: size, touchAction: "none", ...style }}
      className={`flex shrink-0 cursor-grab items-center justify-center rounded-2xl border-4 border-ink/80 shadow-[0_5px_0_0_rgba(19,41,61,0.35)] select-none active:cursor-grabbing disabled:cursor-default ${COLORS[def.color]} ${
        active ? "scale-110 ring-8 ring-glow" : ""
      } ${hint ? "animate-pulse ring-8 ring-glow" : ""} ${dragging ? "opacity-40" : ""}`}
      {...dragProps}
    >
      <PixelIcon name={def.icon as IconName} size={size * 0.55} />
    </button>
  );
}
