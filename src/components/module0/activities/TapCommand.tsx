"use client";

import { useEffect, useState } from "react";
import { speak } from "@/lib/audio/speak";
import { CubiActor, type CubiMove } from "../CubiActor";
import { PicCard } from "../PicCard";
import type { ActivityProps } from "./types";

const MOVES: Record<string, CubiMove> = {
  jump: "jump",
  spin: "spin",
  wave: "wave",
  dance: "dance",
  sleep: "sleep",
};

/** "Cubi dice": Cubi asks for an order; whatever the child taps, Cubi does literally. */
export function TapCommand({ activity, hint, onSubmit }: ActivityProps<"tap-command">) {
  const { commands, prompts } = activity.payload;
  const [taps, setTaps] = useState<string[]>([]);
  const [move, setMove] = useState<{ move: CubiMove; key: number }>({ move: null, key: 0 });
  const prompt = prompts[taps.length];

  useEffect(() => {
    // Ask for the first order right after the activity intro.
    if (prompts[0]) speak(prompts[0].say, { queue: true });
  }, [prompts]);

  const tap = (commandId: string) => {
    if (!prompt) return;
    const next = [...taps, commandId];
    setTaps(next);
    setMove((m) => ({ move: MOVES[commandId] ?? "jump", key: m.key + 1 }));
    const following = prompts[next.length];
    if (following) {
      window.setTimeout(() => speak(following.say), 900);
    } else {
      window.setTimeout(() => onSubmit(next), 1300);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex h-48 items-end justify-center">
        <CubiActor move={move.move} moveKey={move.key} size={150} />
      </div>
      {prompt ? (
        <button
          type="button"
          onClick={() => speak(prompt.say)}
          className="rounded-2xl bg-paper/90 px-5 py-2 text-2xl font-bold text-ink shadow"
        >
          {prompt.say}
        </button>
      ) : null}
      <div className="flex flex-wrap justify-center gap-5">
        {commands.map((c) => (
          <PicCard
            key={c.id}
            pic={c.pic}
            say={c.say}
            size={88}
            testId={`cmd-${c.id}`}
            disabled={!prompt}
            state={hint && prompt?.commandId === c.id ? "hint" : "idle"}
            onTap={() => tap(c.id)}
          />
        ))}
      </div>
    </div>
  );
}
