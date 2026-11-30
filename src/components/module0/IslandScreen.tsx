"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { TopBar } from "@/components/ui/TopBar";
import { strings } from "@/content/strings.es-CL";
import { FINAL_STATION_ID, stations } from "@/content/module0/stations";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { useHydrated } from "@/lib/store/useHydrated";
import { useActiveData, useModule0Completed, useSaveStore } from "@/lib/store/saveStore";
import { useRouter } from "next/navigation";
import { CubiActor } from "./CubiActor";
import { IslandView } from "./IslandView";

/** Marker positions over the island (percent of the 800×500 drawing). */
const MARKERS: Record<string, { left: number; top: number }> = {
  s1: { left: 15, top: 52 },
  s2: { left: 25, top: 62 },
  s3: { left: 35, top: 52 },
  s4: { left: 45, top: 62 },
  s5: { left: 55, top: 52 },
  s6: { left: 65, top: 62 },
  s7: { left: 75, top: 52 },
  s8: { left: 85, top: 62 },
  final: { left: 50, top: 22 },
};

const ANIMATION_MS = 3500;

export function IslandScreen() {
  const hydrated = useHydrated();
  const router = useRouter();
  const completed = useModule0Completed();
  const animatedStages = useActiveData().animatedStages;
  const markAnimated = useSaveStore((s) => s.markAnimated);

  const stages = useMemo(
    () => new Set(stations.filter((s) => completed.includes(s.id)).map((s) => s.islandStage)),
    [completed],
  );
  // Stages unlocked since the last visit play their terraforming animation.
  const fresh = useMemo(
    () => new Set([...stages].filter((n) => !animatedStages.includes(n))),
    [stages, animatedStages],
  );
  const next = stations.find((s) => !completed.includes(s.id));
  const regularDone = stations
    .filter((s) => s.id !== FINAL_STATION_ID)
    .every((s) => completed.includes(s.id));

  useEffect(() => {
    if (!hydrated) return;
    const newOnes = [...fresh];
    if (newOnes.length > 0) {
      playSfx("magic");
      speak(stages.has(9) ? strings.island.allDone : strings.island.growing);
      const id = window.setTimeout(() => markAnimated(newOnes), ANIMATION_MS);
      return () => window.clearTimeout(id);
    }
    speak(
      completed.length === 0
        ? strings.island.welcome
        : stages.has(9)
          ? strings.island.allDone
          : strings.island.next,
    );
    // Run once per visit, after the saved progress loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const celebrating = fresh.size > 0;

  return (
    <main className="flex min-h-dvh flex-col bg-gradient-to-b from-sky-top to-sky-bottom">
      <TopBar
        back={{ href: "/mapa", label: "worldMap" }}
        title={strings.island.title}
        onListen={() =>
          speak(completed.length === 0 ? strings.island.welcome : strings.island.next)
        }
        extra={
          <Link
            href="/isla/libro"
            aria-label={strings.nav.book.text}
            data-testid="open-book"
            onClick={() => speak(strings.nav.book)}
            className="flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-4 border-ink/70 bg-paper text-cmd-repeat shadow-[0_5px_0_0_rgba(19,41,61,0.3)] active:translate-y-1"
          >
            <PixelIcon name="book" size={36} />
          </Link>
        }
      />
      <div
        className="relative mx-auto aspect-[8/5]"
        // Fit the island in the viewport height so the bottom button is never cut off.
        style={{ width: "min(64rem, 100%, calc((100dvh - 216px) * 1.6))" }}
        data-testid="island"
        data-stages={[...stages].sort().join(",")}
      >
        {hydrated ? <IslandView stages={stages} fresh={fresh} /> : null}
        {hydrated
          ? stations.map((station) => {
              const pos = MARKERS[station.id] ?? { left: 50, top: 50 };
              const done = completed.includes(station.id);
              const isNext = next?.id === station.id;
              const isFinal = station.id === FINAL_STATION_ID;
              // Once the finale is done, the open portal takes the marker's place.
              if (isFinal && done) return null;
              const label = strings.island.station(station.order, station.name);
              return (
                <button
                  key={station.id}
                  type="button"
                  data-testid={`station-${station.id}`}
                  data-done={done}
                  aria-label={label.text}
                  onClick={() => {
                    playSfx("pop");
                    speak(isFinal && !regularDone ? strings.island.portalLocked : label);
                    window.setTimeout(() => router.push(`/isla/${station.id}`), 600);
                  }}
                  className={`absolute flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 text-2xl font-black shadow-[0_6px_0_0_rgba(19,41,61,0.35)] active:scale-95 ${
                    done
                      ? "border-ink/70 bg-cmd-move text-white"
                      : isNext
                        ? "animate-pulse border-ink/80 bg-glow text-ink ring-8 ring-glow/60"
                        : "border-ink/60 bg-paper/90 text-ink"
                  }`}
                  style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                >
                  {done ? (
                    <PixelIcon name="star" size={36} />
                  ) : isFinal ? (
                    <PixelIcon name="sparkle" size={36} />
                  ) : (
                    station.order
                  )}
                </button>
              );
            })
          : null}
        {hydrated && stages.has(9) ? (
          <button
            type="button"
            aria-label={strings.island.portalSoon.text}
            data-testid="portal"
            onClick={() => {
              playSfx("magic");
              speak(strings.island.portalSoon);
              window.setTimeout(() => router.push("/mundo/w1"), 700);
            }}
            className="absolute h-36 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: "50%", top: "22%" }}
          />
        ) : null}
        <div className="absolute bottom-0 left-2">
          <button
            type="button"
            aria-label={strings.home.cubiLabel}
            onClick={() => speak(strings.island.next)}
          >
            <CubiActor
              expression={celebrating ? "celebrating" : "happy"}
              move={celebrating ? "jump" : null}
              size={110}
            />
          </button>
        </div>
      </div>
      <div className="flex min-h-20 justify-center pb-4">
        {next && completed.length > 0 ? (
          <IconButton
            icon="play"
            label={strings.island.station(next.order, next.name)}
            showText
            tone="glow"
            onClick={() => window.setTimeout(() => router.push(`/isla/${next.id}`), 500)}
          />
        ) : null}
      </div>
    </main>
  );
}
