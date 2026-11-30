"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { PlayIcon } from "@/components/ui/PlayIcon";
import { strings } from "@/content/strings.es-CL";
import { speak } from "@/lib/audio/speak";
import { CubiSprite, type CubiExpression } from "./CubiSprite";

/** Home: Cubi greets on tap; "Jugar" makes Cubi celebrate and goes to the island. */
export function HomeHero() {
  const router = useRouter();
  const [expression, setExpression] = useState<CubiExpression>("happy");
  const [bounceKey, setBounceKey] = useState(0);

  const celebrate = () => {
    setExpression("celebrating");
    setBounceKey((k) => k + 1);
    speak(strings.home.play);
    window.setTimeout(() => router.push("/isla"), 900);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <button
        type="button"
        onClick={() => speak(strings.home.greeting)}
        aria-label={strings.home.cubiLabel}
        className="animate-float cursor-pointer rounded-3xl"
      >
        <span key={bounceKey} className={bounceKey > 0 ? "animate-bounce-soft block" : "block"}>
          <CubiSprite
            expression={expression}
            size={192}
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
