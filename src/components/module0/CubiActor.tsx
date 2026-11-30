"use client";

import { CubiSprite, type CubiExpression } from "@/components/game/CubiSprite";
import { strings } from "@/content/strings.es-CL";

export type CubiMove = "jump" | "spin" | "wave" | "dance" | "sleep" | "walk" | null;

const MOVE_CLASS: Record<Exclude<CubiMove, null>, string> = {
  jump: "animate-cubi-jump",
  spin: "animate-cubi-spin",
  wave: "animate-cubi-wiggle",
  dance: "animate-cubi-wiggle",
  sleep: "animate-cubi-sleep",
  walk: "animate-cubi-jump",
};

/** Cubi performing an action. Change `moveKey` to replay the same move. */
export function CubiActor({
  expression = "happy",
  move = null,
  moveKey = 0,
  size = 140,
}: {
  expression?: CubiExpression;
  move?: CubiMove;
  moveKey?: number;
  size?: number;
}) {
  return (
    <span key={`${move}-${moveKey}`} className={`inline-block ${move ? MOVE_CLASS[move] : ""}`}>
      <CubiSprite expression={expression} size={size} title={strings.home.cubiLabel} />
    </span>
  );
}
