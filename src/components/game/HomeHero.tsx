"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ParentLockButton } from "@/components/parents/ParentGate";
import { BigButton } from "@/components/ui/BigButton";
import { PlayIcon } from "@/components/ui/PlayIcon";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { useActiveProfile, useSaveStore } from "@/lib/store/saveStore";
import { useHydrated } from "@/lib/store/useHydrated";
import { useWorldAccess } from "@/lib/store/useWorldAccess";
import { CubiSprite, type CubiExpression } from "./CubiSprite";

/**
 * Home: "¿Quién juega?" (when there are several children), Cubi greets on tap, and
 * "Jugar" goes to the island the first time and to the world map afterwards.
 */
export function HomeHero() {
  const router = useRouter();
  const hydrated = useHydrated();
  const profiles = useSaveStore((s) => s.profiles);
  const selectProfile = useSaveStore((s) => s.selectProfile);
  const active = useActiveProfile();
  const { module0Done } = useWorldAccess();
  const [expression, setExpression] = useState<CubiExpression>("happy");
  const [bounceKey, setBounceKey] = useState(0);

  const celebrate = () => {
    setExpression("celebrating");
    setBounceKey((k) => k + 1);
    speak(strings.home.play);
    const target = hydrated && module0Done ? "/mapa" : "/isla";
    window.setTimeout(() => router.push(target), 900);
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="absolute top-4 right-4">
        <ParentLockButton onUnlocked={() => router.push("/padres")} />
      </div>
      {hydrated && profiles.length > 1 ? (
        <div className="flex flex-col items-center gap-2" data-testid="profile-picker">
          <p className="text-xl font-black text-screen">{strings.profiles.whoPlays.text}</p>
          <div className="flex gap-3">
            {profiles.map((p) => {
              const isActive = p.id === active.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  data-testid={`profile-${p.id}`}
                  aria-pressed={isActive}
                  aria-label={p.name}
                  onClick={() => {
                    playSfx("pop");
                    selectProfile(p.id);
                    speak(strings.profiles.hello(p.name));
                  }}
                  className={`flex min-w-24 flex-col items-center rounded-2xl border-4 px-3 py-2 shadow-[0_5px_0_0_rgba(19,41,61,0.3)] ${
                    isActive
                      ? "border-ink/80 bg-glow ring-4 ring-glow/60"
                      : "border-ink/40 bg-paper"
                  }`}
                >
                  <CubiSprite avatar={p.avatar} size={56} />
                  <span className="max-w-28 truncate text-lg font-black text-ink">{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => speak(strings.home.greeting)}
        aria-label={strings.home.cubiLabel}
        className="animate-float cursor-pointer rounded-3xl"
      >
        <span key={bounceKey} className={bounceKey > 0 ? "animate-bounce-soft block" : "block"}>
          <CubiSprite
            expression={expression}
            avatar={hydrated ? active.avatar : "turquesa"}
            size={profiles.length > 1 ? 150 : 192}
            title={strings.home.cubiLabel}
            className="drop-shadow-[0_10px_0_rgba(19,41,61,0.25)]"
          />
        </span>
      </button>
      <p className="rounded-2xl bg-paper/90 px-5 py-2 text-2xl font-bold text-ink shadow">
        {strings.home.greeting.text}
      </p>
      <BigButton
        variant="play"
        icon={<PlayIcon size={40} />}
        label={strings.home.play.text}
        onClick={celebrate}
        className="px-10 text-4xl"
      />
    </div>
  );
}
