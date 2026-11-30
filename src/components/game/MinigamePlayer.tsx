"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ActivityRunner } from "@/components/module0/ActivityRunner";
import { CubiActor } from "@/components/module0/CubiActor";
import { IconButton } from "@/components/ui/IconButton";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { TopBar } from "@/components/ui/TopBar";
import { findMinigame, minigameRecordId } from "@/content/minigames";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { useHydrated } from "@/lib/store/useHydrated";
import { useSaveStore } from "@/lib/store/saveStore";

type Phase = { kind: "intro" } | { kind: "activity"; index: number } | { kind: "done" };

/** A world's minigame: intro → activities (Module 0 engine) → celebration. */
export function MinigamePlayer({ gameId }: { gameId: string }) {
  const game = findMinigame(gameId)!;
  const router = useRouter();
  useHydrated();
  const recordResult = useSaveStore((s) => s.recordResult);
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [listenKey, setListenKey] = useState(0);
  const backHref = `/mundo/${game.worldId}`;

  useEffect(() => {
    const current = findMinigame(gameId);
    if (current) speak(current.intro);
  }, [gameId]);

  const total = game.activities.length;

  return (
    <main className="flex min-h-dvh flex-col bg-gradient-to-b from-[#ffe9b8] to-sky-bottom">
      <TopBar
        back={{ href: backHref, label: "map" }}
        title={game.name}
        onListen={() =>
          phase.kind === "activity" ? setListenKey((k) => k + 1) : speak(game.intro)
        }
      />
      {phase.kind === "intro" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          <CubiActor expression="happy" size={170} />
          <h2 className="text-4xl font-black text-screen">{game.name}</h2>
          <IconButton
            icon="play"
            label={strings.station.start}
            tone="green"
            showText
            testId="start"
            onClick={() => setPhase({ kind: "activity", index: 0 })}
          />
        </div>
      ) : null}
      {phase.kind === "activity" ? (
        <ActivityRunner
          key={game.activities[phase.index]?.id}
          activity={game.activities[phase.index]!}
          listenKey={listenKey}
          onComplete={() => {
            if (phase.index + 1 < total) {
              setPhase({ kind: "activity", index: phase.index + 1 });
              return;
            }
            recordResult(minigameRecordId(game.id), 3, 0);
            playSfx("magic");
            speak(strings.minigame.done);
            setPhase({ kind: "done" });
          }}
        />
      ) : null}
      {phase.kind === "done" ? (
        <div
          className="flex flex-1 flex-col items-center justify-center gap-6"
          data-testid="minigame-complete"
        >
          <CubiActor expression="celebrating" move="jump" size={160} />
          <div className="flex gap-3 text-cmd-collect">
            {[1, 2, 3].map((n) => (
              <span key={n} className="animate-pop-in" style={{ animationDelay: `${n * 200}ms` }}>
                <PixelIcon name="star" size={56} />
              </span>
            ))}
          </div>
          <IconButton
            icon="map"
            label={strings.world.backToMap}
            tone="glow"
            showText
            testId="back-to-map"
            onClick={() => router.push(backHref)}
          />
        </div>
      ) : null}
    </main>
  );
}
