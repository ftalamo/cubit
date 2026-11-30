"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { TopBar } from "@/components/ui/TopBar";
import type { BlockPic } from "@/content/module0/pictures";
import { strings } from "@/content/strings.es-CL";
import { upcomingWorlds, worlds } from "@/content/worlds";
import { worldProgress } from "@/core/progress";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { useActiveProfile, useProgress } from "@/lib/store/saveStore";
import { useHydrated } from "@/lib/store/useHydrated";
import { useWorldAccess } from "@/lib/store/useWorldAccess";
import { BlockTile } from "./BlockTile";
import { CubiSprite } from "./CubiSprite";
import { GroundStrip } from "./GroundStrip";

/** Stops along the map path (percent), island first. */
const STOPS = [
  { left: 9, top: 72 },
  { left: 22, top: 44 },
  { left: 33, top: 74 },
  { left: 44, top: 44 },
  { left: 55, top: 74 },
  { left: 66, top: 44 },
  { left: 76, top: 74 },
  { left: 86, top: 44 },
  { left: 93, top: 76 },
];

/** Ground block that represents each world on the map. */
const WORLD_BLOCK: Record<number, BlockPic> = {
  1: "grass",
  2: "wood",
  3: "stone",
  4: "water",
  5: "dirt",
  6: "sand",
  7: "stone",
  8: "wood",
};

/**
 * World map: the island is the starting point, then the worlds along a path.
 * Locked worlds are visible but greyed out with a padlock; future worlds say "muy pronto".
 */
export function WorldMapScreen() {
  const router = useRouter();
  const hydrated = useHydrated();
  const progress = useProgress();
  const profile = useActiveProfile();
  const { unlocked } = useWorldAccess();

  useEffect(() => {
    speak(strings.map.intro);
  }, []);

  const go = (href: string) => window.setTimeout(() => router.push(href), 500);
  const lastOpen = hydrated ? [...worlds].reverse().find((w) => unlocked.has(w.id)) : undefined;
  const cubiStop = STOPS[lastOpen ? lastOpen.order : 0];

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-b from-sky-top to-[#bff0c0]">
      <TopBar
        back={{ href: "/", label: "home" }}
        title={strings.map.title}
        onListen={() => speak(strings.map.intro)}
      />
      <div className="relative flex-1">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            points={STOPS.map((p) => `${p.left},${p.top}`).join(" ")}
            fill="none"
            stroke="#f1d58a"
            strokeDasharray="2 2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 18 }}
          />
        </svg>

        <button
          type="button"
          data-testid="map-island"
          aria-label={strings.map.island.text}
          onClick={() => {
            playSfx("pop");
            speak(strings.map.island);
            go("/isla");
          }}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
          style={{ left: `${STOPS[0].left}%`, top: `${STOPS[0].top}%` }}
        >
          <span className="flex size-24 items-center justify-center rounded-[40%] border-4 border-ink/70 bg-[#5cb85c] text-5xl shadow-[0_8px_0_0_rgba(19,41,61,0.35)]">
            <span aria-hidden="true">🏝️</span>
          </span>
          <span className="rounded-full bg-white/80 px-2 text-sm font-black text-ink">
            {strings.map.start}
          </span>
        </button>

        {worlds.map((world) => {
          const stop = STOPS[world.order];
          const open = hydrated && unlocked.has(world.id);
          const summary = worldProgress(world, progress);
          const label = strings.map.worldLabel(world.order, world.name);
          return (
            <button
              key={world.id}
              type="button"
              data-testid={`map-${world.id}`}
              data-locked={!open}
              aria-label={open ? label.text : `${label.text}: ${strings.map.locked.text}`}
              onClick={() => {
                if (!open) {
                  playSfx("boing");
                  speak(strings.map.locked);
                  return;
                }
                playSfx("magic");
                speak(label);
                go(`/mundo/${world.id}`);
              }}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
              style={{ left: `${stop.left}%`, top: `${stop.top}%` }}
            >
              <span
                className={`relative flex size-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-ink/70 shadow-[0_8px_0_0_rgba(19,41,61,0.35)] ${
                  open ? "" : "opacity-60 grayscale"
                }`}
              >
                <BlockTile block={WORLD_BLOCK[world.order]} size={88} />
                <span className="absolute inset-0 flex items-center justify-center text-4xl font-black text-white drop-shadow-[0_2px_0_rgba(19,41,61,0.9)]">
                  {open ? world.order : <PixelIcon name="lock" size={40} />}
                </span>
              </span>
              <span className="max-w-32 rounded-full bg-white/80 px-2 text-center text-sm leading-tight font-black text-ink">
                {world.name}
              </span>
              {open ? (
                <span className="flex items-center gap-1 rounded-full bg-white/70 px-2 text-sm font-bold text-ink">
                  <span className="text-cmd-collect">
                    <PixelIcon name="star" size={14} />
                  </span>
                  {summary.stars}/{summary.maxStars}
                </span>
              ) : null}
            </button>
          );
        })}

        {upcomingWorlds.map((world) => {
          const stop = STOPS[world.order];
          if (!stop) return null;
          return (
            <button
              key={world.order}
              type="button"
              data-testid={`map-soon-${world.order}`}
              aria-label={`${world.name}: ${strings.map.soon.text}`}
              onClick={() => speak(strings.map.soon)}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 opacity-50"
              style={{ left: `${stop.left}%`, top: `${stop.top}%` }}
            >
              <span className="flex size-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-dashed border-ink/50 grayscale">
                <BlockTile block={WORLD_BLOCK[world.order]} size={56} />
              </span>
              <span className="max-w-28 rounded-full bg-white/70 px-2 text-center text-xs font-black text-ink">
                {world.name}
              </span>
            </button>
          );
        })}

        {hydrated ? (
          <div
            className="pointer-events-none absolute -translate-x-1/2 transition-all duration-700"
            style={{ left: `${cubiStop.left}%`, top: `calc(${cubiStop.top}% - 130px)` }}
            data-testid="map-cubi"
          >
            <CubiSprite avatar={profile.avatar} size={64} className="animate-float" />
          </div>
        ) : null}
      </div>
      <GroundStrip className="h-14 shrink-0" />
    </main>
  );
}
