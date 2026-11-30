"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { IconEditor } from "@/components/editors/IconEditor";
import { IconButton } from "@/components/ui/IconButton";
import { TopBar } from "@/components/ui/TopBar";
import type { AvailableCommandId } from "@/content/commands";
import { strings } from "@/content/strings.es-CL";
import { createWorld, type TileChar } from "@/core/world";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { maxChipsFor } from "@/lib/game/chips";
import { CREATIVE_SIZE, paint, toWorldSpec, type Brush } from "@/lib/game/creative";
import { useHydrated } from "@/lib/store/useHydrated";
import { currentCreativeWorld, useActiveData, useSaveStore } from "@/lib/store/saveStore";
import { CubiSprite } from "./CubiSprite";
import { ItemSprite } from "./ItemSprite";
import { RunControls, SPEED_MS, type Speed } from "./RunControls";
import { Tile } from "./Tile";
import { useProgramRunner } from "./useProgramRunner";
import { WorldView } from "./WorldView";

const CELL = 60;

const PALETTE: { brush: Brush; key: string; label: string }[] = [
  { brush: { kind: "tile", tile: "G" }, key: "G", label: "Pasto" },
  { brush: { kind: "tile", tile: "D" }, key: "D", label: "Tierra" },
  { brush: { kind: "tile", tile: "A" }, key: "A", label: "Arena" },
  { brush: { kind: "tile", tile: "S" }, key: "S", label: "Piedra" },
  { brush: { kind: "tile", tile: "T" }, key: "T", label: "Árbol" },
  { brush: { kind: "tile", tile: "W" }, key: "W", label: "Agua" },
  { brush: { kind: "tile", tile: "P" }, key: "P", label: "Tablón" },
  { brush: { kind: "tile", tile: "H" }, key: "H", label: "Casa" },
  { brush: { kind: "item", item: "apple" }, key: "apple", label: "Manzana" },
  { brush: { kind: "item", item: "gem" }, key: "gem", label: "Gema" },
  { brush: { kind: "cubi" }, key: "cubi", label: "Cubi" },
];

/** Commands unlocked by playing: World 1 always, then each world's new commands. */
function unlockedCommands(best: Record<string, unknown>): AvailableCommandId[] {
  const played = (worldId: string) => Object.keys(best).some((id) => id.startsWith(`${worldId}-`));
  return [
    "move",
    "turnLeft",
    "turnRight",
    "collect",
    ...(played("w2") ? (["repeat"] as const) : []),
    ...(played("w3") ? (["mine", "place"] as const) : []),
  ];
}

function BrushPreview({ brush }: { brush: Brush }) {
  if (brush.kind === "cubi") return <CubiSprite size={44} />;
  if (brush.kind === "item") return <ItemSprite type={brush.item} size={40} />;
  return (
    <svg viewBox="0 0 16 16" width={44} height={44} shapeRendering="crispEdges" aria-hidden="true">
      <Tile tile={brush.tile} x={0} y={0} />
    </svg>
  );
}

/** Free sandbox: paint your own world, place Cubi, then program it. Autosaved. */
export function CreativeScreen() {
  const hydrated = useHydrated();
  const { creative, progress: best } = useActiveData();
  const { world, chips } = creative;
  const setWorld = useSaveStore((s) => s.setCreativeWorld);
  const setChips = useSaveStore((s) => s.setCreativeChips);
  const resetCreative = useSaveStore((s) => s.resetCreative);

  const [mode, setMode] = useState<"build" | "program">("build");
  const [brushKey, setBrushKey] = useState("S");
  const [speed, setSpeed] = useState<Speed>("normal");
  const painting = useRef(false);
  const brush = PALETTE.find((p) => p.key === brushKey)?.brush ?? {
    kind: "tile",
    tile: "G" as TileChar,
  };

  const initialWorld = useMemo(() => createWorld(toWorldSpec(world)), [world]);
  const toolbox = unlockedCommands(best);

  const runner = useProgramRunner({
    initialWorld,
    chips,
    speed,
    onFinished: () => {
      runner.setMood("happy");
      playSfx("success");
      speak(strings.creative.done);
    },
  });

  useEffect(() => {
    speak(strings.creative.intro);
  }, []);

  const paintAt = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / CELL);
    const y = Math.floor((e.clientY - rect.top) / CELL);
    const result = paint(currentCreativeWorld(), x, y, brush);
    if (result.blocked && e.type === "pointerdown") {
      playSfx("boing");
      speak(strings.creative.blocked);
    }
    if (result.changed) {
      playSfx("tap");
      setWorld(result.world);
    }
  };

  const switchMode = (next: "build" | "program") => {
    runner.reset(initialWorld);
    setMode(next);
    speak(next === "build" ? strings.creative.build : strings.creative.program);
  };

  return (
    <main className="flex min-h-dvh flex-col bg-gradient-to-b from-sky-top to-[#f6e7c8]">
      <TopBar
        back={{ href: "/mundo/w1", label: "map" }}
        title={strings.creative.title}
        onListen={() => speak(strings.creative.intro)}
        extra={
          <div className="flex gap-2">
            <IconButton
              icon="block-plus"
              label={strings.creative.build}
              tone={mode === "build" ? "glow" : "light"}
              narrate={false}
              onClick={() => switchMode("build")}
              testId="mode-build"
            />
            <IconButton
              icon="play"
              label={strings.creative.program}
              tone={mode === "program" ? "glow" : "light"}
              narrate={false}
              onClick={() => switchMode("program")}
              testId="mode-program"
            />
          </div>
        }
      />
      {hydrated ? (
        <div className="flex flex-1 items-start justify-center gap-6 px-6 pb-6">
          {mode === "build" ? (
            <div
              data-testid="creative-grid"
              className="relative touch-none overflow-hidden rounded-2xl border-4 border-ink/70 shadow-[0_8px_0_0_rgba(19,41,61,0.3)] select-none"
              style={{ width: CREATIVE_SIZE * CELL + 8, height: CREATIVE_SIZE * CELL + 8 }}
              onPointerDown={(e) => {
                painting.current = true;
                paintAt(e);
              }}
              onPointerMove={(e) => {
                if (painting.current && brush.kind === "tile") paintAt(e);
              }}
              onPointerUp={() => {
                painting.current = false;
              }}
              onPointerLeave={() => {
                painting.current = false;
              }}
            >
              <svg
                viewBox={`0 0 ${CREATIVE_SIZE * 16} ${CREATIVE_SIZE * 16}`}
                width={CREATIVE_SIZE * CELL}
                height={CREATIVE_SIZE * CELL}
                shapeRendering="crispEdges"
                aria-hidden="true"
              >
                {world.tiles.map((row, y) =>
                  [...row].map((char, x) => (
                    <Tile key={`${x}-${y}`} tile={char as TileChar} x={x} y={y} />
                  )),
                )}
              </svg>
              {world.items.map((it) => (
                <div
                  key={`${it.x}-${it.y}`}
                  className="pointer-events-none absolute flex items-center justify-center"
                  style={{ left: it.x * CELL, top: it.y * CELL, width: CELL, height: CELL }}
                >
                  <ItemSprite type={it.type} size={CELL * 0.6} />
                </div>
              ))}
              <div
                className="pointer-events-none absolute flex items-center justify-center"
                style={{
                  left: world.cubi.x * CELL,
                  top: world.cubi.y * CELL,
                  width: CELL,
                  height: CELL,
                }}
                data-testid="creative-cubi"
                data-cubi={`${world.cubi.x},${world.cubi.y},${world.cubi.dir}`}
              >
                <CubiSprite size={CELL * 0.72} />
                <span
                  className="absolute size-0 border-x-[7px] border-b-[11px] border-x-transparent border-b-glow"
                  style={{
                    transform: `rotate(${{ N: 0, E: 90, S: 180, W: 270 }[world.cubi.dir]}deg) translateY(-${CELL * 0.48}px)`,
                  }}
                  aria-hidden="true"
                />
              </div>
            </div>
          ) : (
            <WorldView
              world={runner.view}
              goals={[]}
              stepMs={SPEED_MS[speed]}
              mood={runner.mood}
              cellSize={CELL}
            />
          )}

          <div className="flex max-w-[30rem] flex-1 flex-col gap-3">
            {mode === "build" ? (
              <>
                <div className="grid grid-cols-4 gap-3 rounded-3xl bg-white/50 p-3">
                  {PALETTE.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      data-testid={`paint-${p.key}`}
                      aria-label={p.label}
                      aria-pressed={p.key === brushKey}
                      onClick={() => {
                        playSfx("tap");
                        speak(p.key === "cubi" ? strings.creative.cubi : p.label);
                        setBrushKey(p.key);
                      }}
                      className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-4 bg-paper ${
                        p.key === brushKey
                          ? "border-cmd-turn ring-4 ring-cmd-turn/60"
                          : "border-ink/50"
                      }`}
                    >
                      <BrushPreview brush={p.brush} />
                      <span className="text-xs font-bold text-ink">{p.label}</span>
                    </button>
                  ))}
                </div>
                <IconButton
                  icon="sparkle"
                  label={strings.creative.clearWorld}
                  showText
                  testId="new-world"
                  onClick={() => {
                    resetCreative();
                    runner.reset();
                  }}
                />
              </>
            ) : (
              <IconEditor
                chips={chips}
                onChange={(next) => {
                  if (runner.status !== "editing") runner.reset();
                  setChips(next);
                }}
                toolbox={toolbox}
                locked={runner.status === "running"}
                activeUid={runner.activeUid}
                iterations={runner.iterations}
                maxChips={maxChipsFor({ two: 20 })}
                controls={
                  <RunControls
                    running={runner.status === "running"}
                    canRun={chips.length > 0}
                    speed={speed}
                    onRun={runner.start}
                    onStop={runner.stop}
                    onStep={runner.step}
                    onReset={() => runner.reset()}
                    onSpeed={setSpeed}
                    onClear={() => {
                      runner.reset();
                      setChips([]);
                    }}
                  />
                }
              />
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}
