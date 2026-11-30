"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { TopBar } from "@/components/ui/TopBar";
import { strings } from "@/content/strings.es-CL";
import { findWorld, nextWorld, previousWorld } from "@/content/worlds";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { useHydrated } from "@/lib/store/useHydrated";
import { useLevelStore } from "@/lib/store/levelStore";
import { CubiSprite } from "./CubiSprite";
import { GroundStrip } from "./GroundStrip";

/** Winding path positions (percent) for up to 11 level stops. */
const PATH = [
  { left: 8, top: 72 },
  { left: 18, top: 52 },
  { left: 28, top: 70 },
  { left: 38, top: 50 },
  { left: 48, top: 68 },
  { left: 58, top: 48 },
  { left: 66, top: 68 },
  { left: 74, top: 46 },
  { left: 82, top: 64 },
  { left: 90, top: 44 },
  { left: 92, top: 18 },
];

/** World screen: the levels as stops along a path, with earned stars. */
export function WorldScreen({ worldId }: { worldId: string }) {
  const world = findWorld(worldId)!;
  const router = useRouter();
  const hydrated = useHydrated();
  const best = useLevelStore((s) => s.best);
  const next = world.levels.find((l) => !best[l.id]);
  const after = nextWorld(world.id);
  const before = previousWorld(world.id);
  const allDone = hydrated && world.levels.every((l) => best[l.id]);

  useEffect(() => {
    const current = findWorld(worldId);
    if (current) speak(current.intro);
  }, [worldId]);

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-b from-sky-top to-[#bff0c0]">
      <TopBar
        back={
          before
            ? { href: `/mundo/${before.id}`, label: "map" }
            : { href: "/isla", label: "island" }
        }
        title={world.name}
        onListen={() => speak(world.intro)}
      />
      <div className="relative flex-1">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            points={PATH.slice(0, world.levels.length)
              .map((p) => `${p.left},${p.top}`)
              .join(" ")}
            fill="none"
            stroke="#f1d58a"
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 26 }}
          />
        </svg>
        {world.levels.map((level, i) => {
          const pos = PATH[i] ?? { left: 50, top: 50 };
          const record = hydrated ? best[level.id] : undefined;
          const isNext = hydrated && next?.id === level.id;
          const label = strings.world.level(level.order, !!level.isChallenge);
          return (
            <button
              key={level.id}
              type="button"
              data-testid={`level-${level.id}`}
              data-stars={record?.stars ?? 0}
              aria-label={label.text}
              onClick={() => {
                playSfx("pop");
                speak(label);
                window.setTimeout(() => router.push(`/nivel/${level.id}`), 400);
              }}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
              style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
            >
              <span
                className={`flex size-20 items-center justify-center rounded-2xl border-4 text-3xl font-black shadow-[0_6px_0_0_rgba(19,41,61,0.35)] ${
                  level.isChallenge
                    ? "border-ink/80 bg-cmd-repeat text-white"
                    : record
                      ? "border-ink/70 bg-cmd-move text-white"
                      : isNext
                        ? "animate-pulse border-ink/80 bg-glow text-ink ring-8 ring-glow/60"
                        : "border-ink/60 bg-paper text-ink"
                }`}
              >
                {level.isChallenge ? <PixelIcon name="star" size={40} /> : level.order}
              </span>
              <span className="flex gap-0.5 rounded-full bg-white/70 px-1.5 py-0.5">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={record && n <= record.stars ? "text-cmd-collect" : "text-ink/20"}
                  >
                    <PixelIcon name="star" size={16} />
                  </span>
                ))}
              </span>
            </button>
          );
        })}
        <div className="absolute top-4 left-6">
          <button
            type="button"
            aria-label={strings.home.cubiLabel}
            onClick={() => speak(world.intro)}
          >
            <CubiSprite size={96} />
          </button>
        </div>
      </div>
      {after ? (
        <button
          type="button"
          data-testid="next-world"
          aria-label={strings.world.nextWorld(after.name).text}
          onClick={() => {
            playSfx("magic");
            speak(strings.world.nextWorld(after.name));
            window.setTimeout(() => router.push(`/mundo/${after.id}`), 600);
          }}
          className={`absolute right-4 bottom-20 flex min-h-16 items-center gap-2 rounded-2xl border-4 border-ink/80 px-4 text-xl font-black shadow-[0_6px_0_0_rgba(19,41,61,0.35)] ${
            allDone ? "animate-pulse bg-glow text-ink ring-8 ring-glow/60" : "bg-paper text-ink"
          }`}
        >
          {after.name}
          <PixelIcon name="play" size={28} />
        </button>
      ) : null}
      <GroundStrip className="h-16 shrink-0" />
    </main>
  );
}
