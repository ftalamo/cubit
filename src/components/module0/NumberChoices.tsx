"use client";

import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";

/** Number options drawn as dots + numeral, so they can be "read" by counting. */
export function NumberChoices({
  choices,
  selected,
  hintValue,
  onSelect,
}: {
  choices: number[];
  selected?: number;
  hintValue?: number;
  onSelect: (value: number) => void;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-5">
      {choices.map((value) => (
        <button
          key={value}
          type="button"
          data-testid={`number-${value}`}
          aria-label={strings.activity.number(value)}
          onClick={() => {
            playSfx("tap");
            speak(strings.activity.number(value));
            onSelect(value);
          }}
          className={`flex min-h-24 min-w-24 flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-paper px-3 shadow-[0_6px_0_0_rgba(19,41,61,0.3)] active:translate-y-1 ${
            selected === value
              ? "border-cmd-turn ring-4 ring-cmd-turn/60"
              : hintValue === value
                ? "animate-pulse border-glow ring-8 ring-glow"
                : "border-ink/70"
          }`}
        >
          <span className="text-4xl font-black text-ink">{value}</span>
          <span className="flex gap-1" aria-hidden="true">
            {Array.from({ length: value }, (_, i) => (
              <span key={i} className="size-3 rounded-full bg-cmd-repeat" />
            ))}
          </span>
        </button>
      ))}
    </div>
  );
}
