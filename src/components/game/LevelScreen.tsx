"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconEditor } from "@/components/editors/IconEditor";
import { IconButton } from "@/components/ui/IconButton";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { TopBar } from "@/components/ui/TopBar";
import { isAvailableCommand } from "@/content/commands";
import { strings } from "@/content/strings.es-CL";
import { conceptReminder, findLevel, findWorld, nextLevel } from "@/content/worlds";
import { countBlocks, evaluateGoals, starsFor } from "@/core/goals";
import { run, type RunResult, type Step } from "@/core/interpreter";
import type { Level } from "@/core/level";
import { createWorld, type WorldState } from "@/core/world";
import { playSfx } from "@/lib/audio/sfx";
import { speak, speakAll } from "@/lib/audio/speak";
import {
  chipsToProgram,
  findChip,
  firstStep,
  maxChipsFor,
  newChip,
  nextNeededCommand,
  programToSpecs,
  type Chip,
} from "@/lib/game/chips";
import { useHydrated } from "@/lib/store/useHydrated";
import { useLevelStore } from "@/lib/store/levelStore";
import { Celebration } from "./Celebration";
import { RunControls, SPEED_MS, type Speed } from "./RunControls";
import { TutorialHand } from "./TutorialHand";
import { WorldView, type CubiMood } from "./WorldView";

/** Level intro, plus the Module 0 concept phrase when the concept is introduced. */
function speakIntro(level: Level) {
  const reminder =
    level.order === 1 || level.concept === "debug" ? conceptReminder(level.concept) : undefined;
  speakAll(reminder ? [level.narration.intro, reminder] : [level.narration.intro]);
}

type Status = "editing" | "running" | "stepping" | "failed" | "missed" | "won";

/** Game screen: world on the left, Cubi's program and toolbox on the right. */
export function LevelScreen({ levelId }: { levelId: string }) {
  const level = findLevel(levelId)!;
  const world = findWorld(level.worldId)!;
  const next = nextLevel(level.id);
  const router = useRouter();
  useHydrated();
  const best = useLevelStore((s) => s.best[level.id]);
  const recordResult = useLevelStore((s) => s.recordResult);

  // The page remounts this component per level, so the initial world is created once.
  const [initialWorld] = useState<WorldState>(() => createWorld(level));
  const toolbox = level.toolbox.filter(isAvailableCommand);
  const maxChips = maxChipsFor(level.stars);
  const isTutorial = level.order === 1;
  const tutorialCommand = toolbox.includes(world.newCommand) ? world.newCommand : toolbox[0];

  const [chips, setChips] = useState<Chip[]>(() =>
    level.starterProgram ? programToSpecs(level.starterProgram).map(newChip) : [],
  );
  const [view, setView] = useState<WorldState>(initialWorld);
  const [status, setStatus] = useState<Status>("editing");
  const [mood, setMood] = useState<CubiMood>("idle");
  const [activeUid, setActiveUid] = useState<string>();
  const [iterations, setIterations] = useState<Record<string, string>>({});
  const [speed, setSpeed] = useState<Speed>("normal");
  const [hintLevel, setHintLevel] = useState(0);
  const [earned, setEarned] = useState<1 | 2 | 3>();

  const gen = useRef<Generator<Step, RunResult, void> | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const intro = () => speakIntro(level);

  useEffect(() => {
    const current = findLevel(levelId);
    if (current) speakIntro(current);
    const pending = timer;
    return () => window.clearTimeout(pending.current);
  }, [levelId]);

  const stopTimer = () => window.clearTimeout(timer.current);
  const repeatTimesOf = (uid: string) => findChip(chips, uid)?.times ?? 0;

  const reset = () => {
    stopTimer();
    gen.current = null;
    setView(initialWorld);
    setMood("idle");
    setActiveUid(undefined);
    setIterations({});
    setStatus("editing");
    setEarned(undefined);
  };

  const finish = (result: RunResult) => {
    gen.current = null;
    setActiveUid(undefined);
    setIterations({});
    if (result.status === "failed") return; // the error step already reacted
    const goals = evaluateGoals(level.goals, result.world);
    if (goals.every((g) => g.met)) {
      const prog = chipsToProgram(chips);
      const stars = starsFor(level, true, countBlocks(prog)) as 1 | 2 | 3;
      recordResult(level.id, stars, countBlocks(prog));
      setMood("happy");
      setStatus("won");
      playSfx("success");
      speakAll([
        level.narration.success,
        strings.game.stars(stars),
        ...(stars < 3 ? [strings.game.tryFewer] : []),
      ]);
      window.setTimeout(() => setEarned(stars), 900);
      return;
    }
    setMood("bump");
    setStatus("missed");
    playSfx("boing");
    const missedReach = goals.some((g) => !g.met && g.goal.type === "reach");
    speak(missedReach ? strings.game.notReached : strings.game.notCollected);
  };

  /** Advances one step. Returns false when the run is over. */
  const advance = (): boolean => {
    if (!gen.current) gen.current = run(chipsToProgram(chips), initialWorld);
    const next = gen.current.next();
    if (next.done) {
      finish(next.value);
      return false;
    }
    const step = next.value;
    setView(step.world);
    setActiveUid(step.stmtId);
    switch (step.event.kind) {
      case "iteration": {
        const label = `${step.event.index + 1}/${repeatTimesOf(step.stmtId)}`;
        setIterations((it) => ({ ...it, [step.stmtId]: label }));
        break;
      }
      case "moved":
      case "turned":
        playSfx("tap");
        break;
      case "collected":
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
    gen.current = run(chipsToProgram(chips), initialWorld);
    setStatus("running");
    speak(strings.game.run);
    timer.current = window.setTimeout(loop, 500);
  };

  const step = () => {
    if (chips.length === 0) return;
    if (status !== "stepping") {
      reset();
      gen.current = run(chipsToProgram(chips), initialWorld);
      setStatus("stepping");
    }
    advance();
  };

  const stop = () => {
    stopTimer();
    gen.current = null;
    setActiveUid(undefined);
    setIterations({});
    setStatus("editing");
  };

  const edit = (next: Chip[]) => {
    if (status !== "editing") reset();
    setChips(next);
  };

  const hint = () => {
    const levelN = Math.min(hintLevel + 1, 3);
    setHintLevel(levelN);
    speak(level.narration[`hint${levelN}` as "hint1" | "hint2" | "hint3"]);
    if (levelN === 3 && chips.length === 0) {
      const first = firstStep(level.solution);
      if (first) edit([newChip(first)]);
    }
  };

  const hintCommand =
    hintLevel >= 2 && status === "editing" ? nextNeededCommand(chips, level.solution) : undefined;
  const running = status === "running";
  const title = strings.game.levelTitle(world.order, level.order, !!level.isChallenge);

  return (
    <main className="flex min-h-dvh flex-col bg-gradient-to-b from-sky-top to-sky-bottom">
      <TopBar
        back={{ href: `/mundo/${world.id}`, label: "map" }}
        title={title}
        onListen={intro}
        extra={
          <>
            <div
              className="flex gap-1"
              aria-label={best ? strings.game.stars(best.stars).text : undefined}
            >
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={best && n <= best.stars ? "text-cmd-collect" : "text-ink/20"}
                >
                  <PixelIcon name="star" size={30} />
                </span>
              ))}
            </div>
            <IconButton
              icon="bulb"
              label={strings.game.hint}
              narrate={false}
              tone="glow"
              onClick={hint}
              testId="hint"
            />
          </>
        }
      />
      <div className="flex flex-1 items-start justify-center gap-6 px-6 pb-6">
        <div className="pt-2">
          <WorldView
            world={view}
            goals={level.goals}
            stepMs={SPEED_MS[speed]}
            mood={mood}
            cellSize={Math.floor(Math.min(84, 520 / Math.max(level.grid.width, level.grid.height)))}
          />
        </div>
        <div className="flex max-w-[30rem] flex-1 flex-col gap-3">
          <IconEditor
            chips={chips}
            onChange={edit}
            toolbox={toolbox}
            locked={running}
            activeUid={activeUid}
            hintCommand={hintCommand}
            maxChips={maxChips}
            iterations={iterations}
            toolboxOverlay={
              isTutorial && chips.length === 0 && tutorialCommand
                ? { command: tutorialCommand, node: <TutorialHand /> }
                : undefined
            }
            controls={
              <RunControls
                running={running}
                canRun={chips.length > 0}
                speed={speed}
                onRun={start}
                onStop={stop}
                onStep={step}
                onReset={reset}
                onSpeed={(s) => {
                  setSpeed(s);
                  speak(
                    s === "slow"
                      ? strings.game.speedSlow
                      : s === "fast"
                        ? strings.game.speedFast
                        : strings.game.speedNormal,
                  );
                }}
                onClear={() => {
                  speak(strings.game.clear);
                  edit([]);
                }}
                runOverlay={
                  isTutorial && chips.length > 0 && status === "editing" ? (
                    <TutorialHand />
                  ) : undefined
                }
              />
            }
          />
        </div>
      </div>
      {earned ? (
        <Celebration
          stars={earned}
          onReplay={() => {
            reset();
            setChips(level.starterProgram ? programToSpecs(level.starterProgram).map(newChip) : []);
            intro();
          }}
          onMap={() => router.push(`/mundo/${world.id}`)}
          onNext={next ? () => router.push(`/nivel/${next.id}`) : undefined}
        />
      ) : null}
    </main>
  );
}
