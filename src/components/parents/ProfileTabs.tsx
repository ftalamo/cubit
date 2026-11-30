"use client";

import { CubiSprite } from "@/components/game/CubiSprite";
import { strings } from "@/content/strings.es-CL";
import type { Profile } from "@/lib/save/saveData";

/** Chooses which child's data the parents area shows. */
export function ProfileTabs({
  profiles,
  selected,
  onSelect,
}: {
  profiles: Profile[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  if (profiles.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label={strings.parents.profile}>
      {profiles.map((p) => (
        <button
          key={p.id}
          type="button"
          role="tab"
          aria-selected={p.id === selected}
          onClick={() => onSelect(p.id)}
          className={`flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 font-semibold ${
            p.id === selected ? "border-ink bg-white" : "border-transparent bg-white/60 text-ink/70"
          }`}
        >
          <CubiSprite avatar={p.avatar} size={28} />
          {p.name}
        </button>
      ))}
    </div>
  );
}
