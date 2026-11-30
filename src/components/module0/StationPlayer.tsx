"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { NumberBadge } from "@/components/ui/NumberBadge";
import { TopBar } from "@/components/ui/TopBar";
import { strings } from "@/content/strings.es-CL";
import { bookStations, FINAL_STATION_ID, findStation } from "@/content/module0/stations";
import { playSfx } from "@/lib/audio/sfx";
import { speak, speakAll } from "@/lib/audio/speak";
import { useHydrated } from "@/lib/store/useHydrated";
import { useModule0Store } from "@/lib/store/module0Store";
import { ActivityRunner } from "./ActivityRunner";
import { CubiActor } from "./CubiActor";

type Phase = { kind: "intro" } | { kind: "activity"; index: number } | { kind: "phrase" };

/** Plays a station: intro → activities → Cubi's concept phrase (a new page in the book). */
export function StationPlayer({ stationId }: { stationId: string }) {
  const station = findStation(stationId);
  const router = useRouter();
  useHydrated();
  const completeStation = useModule0Store((s) => s.completeStation);
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [listenKey, setListenKey] = useState(0);
  const isFinal = stationId === FINAL_STATION_ID;

  const sayPhrase = () => {
    if (!station) return;
    if (isFinal) {
      speakAll([
        strings.station.finalPhrases,
        ...bookStations.map((s) => s.conceptPhrase),
        station.conceptPhrase,
      ]);
    } else {
      speakAll([station.conceptPhrase, strings.station.sticker]);
    }
  };

  useEffect(() => {
    if (station) speak(station.intro);
  }, [station]);

  if (!station) return null;

  const listen = () => {
    if (phase.kind === "intro") speak(station.intro);
    else if (phase.kind === "phrase") sayPhrase();
    else setListenKey((k) => k + 1);
  };

  const finish = () => {
    completeStation(station.id);
    playSfx("magic");
    setPhase({ kind: "phrase" });
    window.setTimeout(sayPhrase, 300);
  };

  const total = station.activities.length;

  return (
    <main className="flex min-h-dvh flex-col bg-gradient-to-b from-sky-top to-sky-bottom">
      <TopBar
        back={{ href: "/isla", label: "island" }}
        title={station.name}
        onListen={listen}
        extra={
          phase.kind === "activity" ? (
            <div
              className="flex gap-2"
              aria-label={strings.station.progress(phase.index + 1, total)}
            >
              {station.activities.map((a, i) => (
                <span
                  key={a.id}
                  className={`size-5 rounded-full border-2 border-ink/50 ${
                    i < phase.index ? "bg-cmd-move" : i === phase.index ? "bg-glow" : "bg-white/60"
                  }`}
                />
              ))}
            </div>
          ) : null
        }
      />

      {phase.kind === "intro" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          <CubiActor expression="happy" size={170} />
          <div className="flex items-center gap-3">
            <NumberBadge value={station.order === 9 ? "★" : station.order} color="#8e5cc8" />
            <h2 className="text-4xl font-black text-screen">{station.name}</h2>
          </div>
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
          key={station.activities[phase.index]?.id}
          activity={station.activities[phase.index]!}
          listenKey={listenKey}
          onComplete={() => {
            if (phase.index + 1 < total) setPhase({ kind: "activity", index: phase.index + 1 });
            else finish();
          }}
        />
      ) : null}

      {phase.kind === "phrase" ? (
        <div
          className="flex flex-1 flex-col items-center justify-center gap-6 px-6"
          data-testid="station-complete"
        >
          <CubiActor expression="celebrating" move="jump" size={160} />
          <button
            type="button"
            onClick={sayPhrase}
            className="animate-pop-in max-w-3xl rounded-3xl border-4 border-cmd-repeat bg-paper px-8 py-6 text-center text-3xl font-black text-ink shadow-[0_8px_0_0_rgba(142,92,200,0.5)]"
          >
            “{station.conceptPhrase}”
          </button>
          <IconButton
            icon="home"
            label={strings.station.backToIsland}
            tone="glow"
            showText
            testId="back-to-island"
            onClick={() => window.setTimeout(() => router.push("/isla"), 400)}
          />
        </div>
      ) : null}
    </main>
  );
}
