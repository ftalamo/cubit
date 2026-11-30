"use client";

import { useState } from "react";
import { playSfx } from "@/lib/audio/sfx";
import { ConfirmButton } from "../ConfirmButton";
import { PicCard } from "../PicCard";
import type { ActivityProps } from "./types";

/** Tap an item, then tap the group where it belongs. Tap a sorted item to take it back. */
export function SortByRule({ activity, hint, onSubmit }: ActivityProps<"sort-by-rule">) {
  const { groups, items } = activity.payload;
  const [placement, setPlacement] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string>();
  const pending = items.filter((it) => !placement[it.id]);
  const hintItem = hint ? (selected ?? pending[0]?.id) : undefined;
  const hintGroup = hint && hintItem ? activity.answer[hintItem] : undefined;

  const place = (groupId: string) => {
    if (!selected) return;
    playSfx("pop");
    setPlacement((p) => ({ ...p, [selected]: groupId }));
    setSelected(undefined);
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex min-h-[132px] flex-wrap justify-center gap-4">
        {pending.map((it) => (
          <PicCard
            key={it.id}
            pic={it.pic}
            say={it.say}
            testId={`item-${it.id}`}
            state={selected === it.id ? "selected" : hintItem === it.id ? "hint" : "idle"}
            onTap={() => setSelected(it.id)}
          />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-6">
        {groups.map((g) => (
          <div
            key={g.id}
            className={`flex min-w-64 flex-col items-center gap-3 rounded-3xl border-4 p-3 ${
              hintGroup === g.id && selected
                ? "border-glow bg-glow/20"
                : "border-ink/30 bg-white/50"
            }`}
          >
            <PicCard
              pic={g.pic}
              say={g.say}
              size={80}
              testId={`group-${g.id}`}
              state={hintGroup === g.id && selected ? "hint" : "idle"}
              onTap={() => place(g.id)}
            />
            <div className="flex min-h-20 flex-wrap justify-center gap-2">
              {items
                .filter((it) => placement[it.id] === g.id)
                .map((it) => (
                  <PicCard
                    key={it.id}
                    pic={it.pic}
                    size={48}
                    showLabel={false}
                    state="done"
                    testId={`sorted-${it.id}`}
                    onTap={() =>
                      setPlacement((p) => {
                        const next = { ...p };
                        delete next[it.id];
                        return next;
                      })
                    }
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
      {pending.length === 0 ? <ConfirmButton onClick={() => onSubmit(placement)} /> : null}
    </div>
  );
}
