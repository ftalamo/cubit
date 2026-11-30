"use client";

import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { playSfx } from "@/lib/audio/sfx";
import { strings } from "@/content/strings.es-CL";

export type Speed = "slow" | "normal" | "fast";
export const SPEED_MS: Record<Speed, number> = { slow: 900, normal: 600, fast: 280 };
const NEXT_SPEED: Record<Speed, Speed> = { slow: "normal", normal: "fast", fast: "slow" };
const SPEED_EMOJI: Record<Speed, string> = { slow: "🐢", normal: "🚶", fast: "🐇" };
const SPEED_LABEL = {
  slow: strings.game.speedSlow,
  normal: strings.game.speedNormal,
  fast: strings.game.speedFast,
} as const;

/** Run / step / reset / speed / clear. */
export function RunControls({
  running,
  canRun,
  speed,
  onRun,
  onStop,
  onStep,
  onReset,
  onSpeed,
  onClear,
  runOverlay,
}: {
  running: boolean;
  canRun: boolean;
  speed: Speed;
  onRun: () => void;
  onStop: () => void;
  onStep: () => void;
  onReset: () => void;
  onSpeed: (speed: Speed) => void;
  onClear: () => void;
  runOverlay?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative">
        {running ? (
          <IconButton
            icon="stop"
            label={strings.game.stop}
            tone="glow"
            showText
            onClick={onStop}
            testId="stop"
          />
        ) : (
          <IconButton
            icon="play"
            label={strings.game.run}
            tone="green"
            showText
            onClick={onRun}
            disabled={!canRun}
            testId="run"
          />
        )}
        {runOverlay}
      </div>
      <IconButton
        icon="step"
        label={strings.game.step}
        onClick={onStep}
        disabled={running || !canRun}
        testId="step"
      />
      <IconButton icon="replay" label={strings.game.reset} onClick={onReset} testId="reset" />
      <button
        type="button"
        data-testid="speed"
        data-speed={speed}
        aria-label={SPEED_LABEL[speed].text}
        onClick={() => {
          playSfx("tap");
          onSpeed(NEXT_SPEED[speed]);
        }}
        className="flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-4 border-ink/70 bg-paper text-3xl shadow-[0_5px_0_0_rgba(19,41,61,0.3)] active:translate-y-1"
      >
        <span aria-hidden="true">{SPEED_EMOJI[speed]}</span>
      </button>
      <button
        type="button"
        data-testid="clear"
        aria-label={strings.game.clear.text}
        disabled={running}
        onClick={() => {
          playSfx("tap");
          onClear();
        }}
        className="flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-4 border-ink/70 bg-paper text-3xl shadow-[0_5px_0_0_rgba(19,41,61,0.3)] active:translate-y-1 disabled:opacity-40"
      >
        <span aria-hidden="true">🧹</span>
      </button>
    </div>
  );
}
