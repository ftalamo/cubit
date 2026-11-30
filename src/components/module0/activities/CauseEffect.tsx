"use client";

import { useState } from "react";
import { GEM_COLORS } from "@/components/game/GemIcon";
import { strings } from "@/content/strings.es-CL";
import { COLOR_NAMES } from "@/content/module0/pictures";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { ConfirmButton } from "../ConfirmButton";
import { Picture, pictureSay } from "../Picture";
import type { ActivityProps } from "./types";

/**
 * Explore: each lever shows its effect. Once every lever was tried, Cubi asks which lever
 * causes a given effect; the child picks it and confirms.
 */
export function CauseEffect({ activity, hint, onSubmit }: ActivityProps<"cause-effect">) {
  const { levers, ask } = activity.payload;
  const [tried, setTried] = useState<string[]>([]);
  const [active, setActive] = useState<string>();
  const [selected, setSelected] = useState<string>();
  const asking = tried.length === levers.length;
  const question = strings.activity.whichLever(pictureSay(ask));

  const pull = (id: string) => {
    playSfx("pop");
    if (asking) {
      setSelected(id);
      speak(strings.activity.lever(COLOR_NAMES[levers.find((l) => l.id === id)?.color ?? "red"]));
      return;
    }
    const lever = levers.find((l) => l.id === id);
    setActive(id);
    if (lever) speak(pictureSay(lever.effect));
    const next = tried.includes(id) ? tried : [...tried, id];
    setTried(next);
    if (next.length === levers.length) window.setTimeout(() => speak(question), 1200);
  };

  const shown = levers.find((l) => l.id === active);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex h-36 w-64 items-center justify-center rounded-3xl bg-white/50">
        {asking ? (
          <button
            type="button"
            onClick={() => speak(question)}
            className="flex items-center gap-4 text-2xl font-bold text-ink"
          >
            <span aria-hidden="true">?</span>
            <Picture id={ask} size={96} />
          </button>
        ) : shown ? (
          <span key={`${shown.id}-${tried.length}`} className="animate-pop-in">
            <Picture id={shown.effect} size={110} />
          </span>
        ) : null}
      </div>
      <div className="flex gap-8">
        {levers.map((l) => {
          const c = GEM_COLORS[l.color];
          const isOn = !asking && active === l.id;
          const glow = hint && asking && l.id === activity.answer;
          return (
            <button
              key={l.id}
              type="button"
              data-testid={`lever-${l.id}`}
              aria-label={strings.activity.lever(COLOR_NAMES[l.color])}
              onClick={() => pull(l.id)}
              className={`relative flex h-36 w-24 flex-col items-center justify-end rounded-3xl border-4 bg-paper pb-3 shadow-[0_6px_0_0_rgba(19,41,61,0.3)] ${
                selected === l.id
                  ? "border-cmd-turn ring-4 ring-cmd-turn/60"
                  : glow
                    ? "border-glow ring-8 ring-glow animate-pulse"
                    : "border-ink/70"
              }`}
            >
              <span
                className="absolute top-4 h-16 w-3 origin-bottom rounded bg-ink/70 transition-transform"
                style={{ transform: isOn ? "rotate(35deg)" : "rotate(-35deg)" }}
                aria-hidden="true"
              />
              <span
                className="absolute top-2 size-8 rounded-full border-4 border-ink/60 transition-transform"
                style={{
                  background: c.base,
                  transform: isOn ? "translateX(22px)" : "translateX(-22px)",
                }}
                aria-hidden="true"
              />
              <span
                className="h-5 w-16 rounded-lg"
                style={{ background: c.dark }}
                aria-hidden="true"
              />
              {tried.includes(l.id) && !asking ? (
                <span className="absolute -top-3 -right-3 rounded-full bg-cmd-move px-2 text-white">
                  ✓
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {asking && selected ? <ConfirmButton onClick={() => onSubmit(selected)} /> : null}
    </div>
  );
}
