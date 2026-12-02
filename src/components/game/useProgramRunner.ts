"use client";

import { useEffect, useRef, useState } from "react";
import { strings } from "@/content/strings.es-CL";
import { run, type RunResult, type Step } from "@/core/interpreter";
import type { WorldState } from "@/core/world";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { chipsToProgram, findChip, type Chip } from "@/lib/game/chips";
import { SPEED_MS, type Speed } from "./RunControls";
import type { CubiMood } from "./WorldView";

export type RunStatus = "editing" | "running" | "stepping" | "failed" | "finished";

/**
 * Runs an icon-mode program on a world, step by step, with timers, sounds and Cubi's
 * reactions to errors. Shared by levels and the creative mode.
 * `onFinished` is called when the program ends without errors.
 */
export function useProgramRunner({
  initialWorld,
  chips,
  speed,
  onFinished,
  stopWhen,
}: {
  initialWorld: WorldState;
  chips: Chip[];
  speed: Speed;
  onFinished: (result: RunResult) => void;
  /** Ends the run successfully as soon as this is true (e.g. every level goal met). */
  stopWhen?: (world: WorldState) => boolean;
}) {
  const [view, setView] = useState<WorldState>(initialWorld);
  const [status, setStatus] = useState<RunStatus>("editing");
  const [mood, setMood] = useState<CubiMood>("idle");
  const [activeUid, setActiveUid] = useState<string>();
  const [iterations, setIterations] = useState<Record<string, string>>({});

  const gen = useRef<Generator<Step, RunResult, void> | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(() => {
    const pending = timer;
    return () => window.clearTimeout(pending.current);
  }, []);

  const clearRun = () => {
    window.clearTimeout(timer.current);
    gen.current = null;
    setActiveUid(undefined);
    setIterations({});
  };

  const reset = (world: WorldState = initialWorld) => {
    clearRun();
    setView(world);
    setMood("idle");
    setStatus("editing");
  };

  /** Advances one step. Returns false when the run is over. */
  const advance = (): boolean => {
    if (!gen.current) gen.current = run(chipsToProgram(chips), initialWorld, { stopWhen });
    const next = gen.current.next();
    if (next.done) {
      clearRun();
      setStatus("finished");
      onFinished(next.value);
      return false;
    }
    const step = next.value;
    setView(step.world);
    setActiveUid(step.stmtId);
    switch (step.event.kind) {
      case "iteration": {
        const label = `${step.event.index + 1}/${findChip(chips, step.stmtId)?.times ?? 0}`;
        setIterations((it) => ({ ...it, [step.stmtId]: label }));
        break;
      }
      case "moved":
      case "turned":
        playSfx("tap");
        break;
      case "collected":
      case "mined":
      case "placed":
        playSfx("pop");
        break;
      case "error": {
        const error = step.event.error;
        setMood(error === "fellInWater" ? "splash" : error === "stepLimit" ? "dizzy" : "bump");
        setStatus("failed");
        playSfx("boing");
        speak(strings.game.errors[error]);
        gen.current = null;
        return false;
      }
      default:
        break;
    }
    return true;
  };

  const loop = () => {
    if (advance()) timer.current = window.setTimeout(loop, SPEED_MS[speedRef.current]);
  };

  const start = () => {
    if (chips.length === 0) {
      speak(strings.game.emptyProgram);
      return;
    }
    reset();
    gen.current = run(chipsToProgram(chips), initialWorld, { stopWhen });
    setStatus("running");
    speak(strings.game.run);
    timer.current = window.setTimeout(loop, 500);
  };

  const step = () => {
    if (chips.length === 0) return;
    if (status !== "stepping") {
      reset();
      gen.current = run(chipsToProgram(chips), initialWorld, { stopWhen });
      setStatus("stepping");
    }
    advance();
  };

  const stop = () => {
    clearRun();
    setStatus("editing");
  };

  return { view, status, mood, setMood, activeUid, iterations, start, step, stop, reset };
}
