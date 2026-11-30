"use client";

import { IconButton } from "@/components/ui/IconButton";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { strings } from "@/content/strings.es-CL";
import { CubiSprite } from "./CubiSprite";

const CONFETTI = ["#e5484d", "#3a7bd5", "#2fb36b", "#f4c430", "#8e5cc8", "#2ec4b6"];

/** End-of-level party: falling cube confetti, dancing Cubi, earned stars, next steps. */
export function Celebration({
  stars,
  onReplay,
  onNext,
  onMap,
}: {
  stars: 1 | 2 | 3;
  onReplay: () => void;
  onNext?: () => void;
  onMap: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-screen/40"
      data-testid="celebration"
      data-stars={stars}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className="absolute size-4 motion-safe:animate-[confetti_2.4s_linear_infinite]"
            style={{
              left: `${(i * 37) % 100}%`,
              top: "-5%",
              background: CONFETTI[i % CONFETTI.length],
              animationDelay: `${(i % 7) * 0.3}s`,
            }}
          />
        ))}
      </div>
      <div className="relative flex flex-col items-center gap-5 rounded-3xl border-4 border-ink/70 bg-paper px-12 py-8 shadow-[0_10px_0_0_rgba(19,41,61,0.35)]">
        <span className="animate-cubi-jump">
          <CubiSprite expression="celebrating" size={130} title={strings.home.cubiLabel} />
        </span>
        <div className="flex gap-3" aria-label={strings.game.stars(stars).text}>
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`animate-pop-in ${n <= stars ? "text-cmd-collect" : "text-ink/15"}`}
              style={{ animationDelay: `${n * 250}ms` }}
            >
              <PixelIcon name="star" size={64} />
            </span>
          ))}
        </div>
        <div className="flex gap-4">
          <IconButton
            icon="replay"
            label={strings.game.replay}
            onClick={onReplay}
            testId="replay"
          />
          <IconButton icon="map" label={strings.world.backToMap} onClick={onMap} testId="to-map" />
          {onNext ? (
            <IconButton
              icon="play"
              label={strings.game.next}
              tone="green"
              showText
              onClick={onNext}
              testId="next-level"
              pulse
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
