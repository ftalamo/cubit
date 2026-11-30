"use client";

import { useEffect } from "react";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { TopBar } from "@/components/ui/TopBar";
import { strings } from "@/content/strings.es-CL";
import { bookStations } from "@/content/module0/stations";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { useHydrated } from "@/lib/store/useHydrated";
import { useModule0Store } from "@/lib/store/module0Store";

/** "El Libro de Cubi": one page per station with its concept phrase (tap to hear it). */
export function CubiBook() {
  const hydrated = useHydrated();
  const completed = useModule0Store((s) => s.completed);

  useEffect(() => {
    speak(strings.book.title);
  }, []);

  return (
    <main className="flex min-h-dvh flex-col bg-gradient-to-b from-[#e9dcff] to-sky-bottom">
      <TopBar
        back={{ href: "/isla", label: "island" }}
        title={strings.book.title.text}
        onListen={() => speak(strings.book.title)}
      />
      <div className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-5 p-6 md:grid-cols-4">
        {bookStations.map((station) => {
          const unlocked = hydrated && completed.includes(station.id);
          return (
            <button
              key={station.id}
              type="button"
              data-testid={`page-${station.id}`}
              data-unlocked={unlocked}
              aria-label={unlocked ? station.conceptPhrase : strings.book.locked.text}
              onClick={() => {
                playSfx("tap");
                speak(unlocked ? station.conceptPhrase : strings.book.locked);
              }}
              className={`flex min-h-48 flex-col items-center justify-center gap-3 rounded-3xl border-4 p-4 text-center shadow-[0_6px_0_0_rgba(19,41,61,0.25)] ${
                unlocked ? "border-cmd-repeat bg-paper" : "border-dashed border-ink/30 bg-white/40"
              }`}
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-cmd-repeat text-2xl font-black text-white">
                {station.order}
              </span>
              {unlocked ? (
                <>
                  <span className="text-lg font-black text-screen">{station.name}</span>
                  <span className="text-base font-bold text-ink">“{station.conceptPhrase}”</span>
                  <span className="text-cmd-turn" aria-hidden="true">
                    <PixelIcon name="speaker" size={28} />
                  </span>
                </>
              ) : (
                <span className="text-ink/40" aria-hidden="true">
                  <PixelIcon name="lock" size={40} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </main>
  );
}
