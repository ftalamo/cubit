"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IconEditor } from "@/components/editors/IconEditor";
import { IconButton } from "@/components/ui/IconButton";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { TopBar } from "@/components/ui/TopBar";
import { isAvailableCommand } from "@/content/commands";
import { strings } from "@/content/strings.es-CL";
import { conceptReminder, findLevel, findWorld, nextLevel } from "@/content/worlds";
import { countBlocks, evaluateGoals, isGoalMet, starsFor } from "@/core/goals";
import type { Level } from "@/core/level";
import { createWorld, type WorldState } from "@/core/world";
import { playSfx } from "@/lib/audio/sfx";
import { speak, speakAll } from "@/lib/audio/speak";
import {
  chipsToProgram,
  firstStep,
  maxChipsFor,
  newChip,
  nextNeededCommand,
  programToSpecs,
  type Chip,
} from "@/lib/game/chips";
import { useHydrated } from "@/lib/store/useHydrated";
import { useProgress, useSaveStore } from "@/lib/store/saveStore";
import { Celebration } from "./Celebration";
import { RunControls, SPEED_MS, type Speed } from "./RunControls";
import { TutorialHand } from "./TutorialHand";
import { useProgramRunner } from "./useProgramRunner";
import { WorldView } from "./WorldView";

/** Level intro, plus the Module 0 concept phrase when the concept is introduced. */
function speakIntro(level: Level) {
  const reminder =
    level.order === 1 || level.concept === "debug" ? conceptReminder(level.concept) : undefined;
  speakAll(reminder ? [level.narration.intro, reminder] : [level.narration.intro]);
}

/** Game screen: world on the left, Cubi's program and toolbox on the right. */
export function LevelScreen({ levelId }: { levelId: string }) {
  const level = findLevel(levelId)!;
  const world = findWorld(level.worldId)!;
  const next = nextLevel(level.id);
  const router = useRouter();
  useHydrated();
  const best = useProgress()[level.id];
  const recordResult = useSaveStore((s) => s.recordResult);

  // The page remounts this component per level, so the initial world is created once.
  const [initialWorld] = useState<WorldState>(() => createWorld(level));
  const toolbox = level.toolbox.filter(isAvailableCommand);
  const maxChips = maxChipsFor(level.stars);
  const isTutorial = level.order === 1;
  const tutorialCommand = toolbox.includes(world.newCommand) ? world.newCommand : toolbox[0];

  const [chips, setChips] = useState<Chip[]>(() =>
    level.starterProgram ? programToSpecs(level.starterProgram).map(newChip) : [],
  );
  const [speed, setSpeed] = useState<Speed>("normal");
  const [hintLevel, setHintLevel] = useState(0);
  const [earned, setEarned] = useState<1 | 2 | 3>();

  const intro = () => speakIntro(level);

  useEffect(() => {
    const current = findLevel(levelId);
    if (current) speakIntro(current);
  }, [levelId]);

  const runner = useProgramRunner({
    initialWorld,
    chips,
    speed,
    stopWhen: (world) => level.goals.every((goal) => isGoalMet(goal, world)),
    onFinished: (result) => {
      const goals = evaluateGoals(level.goals, result.world);
      if (goals.every((g) => g.met)) {
        const blocks = countBlocks(chipsToProgram(chips));
        const stars = starsFor(level, true, blocks) as 1 | 2 | 3;
        recordResult(level.id, stars, blocks);
        runner.setMood("happy");
        playSfx("success");
        speakAll([
          level.narration.success,
          strings.game.stars(stars),
          ...(stars < 3 ? [strings.game.tryFewer] : []),
        ]);
        window.setTimeout(() => setEarned(stars), 900);
        return;
      }
      runner.setMood("bump");
      playSfx("boing");
      const missedReach = goals.some((g) => !g.met && g.goal.type === "reach");
      speak(missedReach ? strings.game.notReached : strings.game.notCollected);
    },
  });
  const { view, status, mood, activeUid, iterations } = runner;

  const reset = () => {
    runner.reset();
    setEarned(undefined);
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
                onRun={runner.start}
                onStop={runner.stop}
                onStep={runner.step}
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
