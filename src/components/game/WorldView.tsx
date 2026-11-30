"use client";

import type { Direction } from "@/core/ast";
import type { Goal } from "@/core/level";
import { isTileChar, type WorldState } from "@/core/world";
import { CubiSprite, type CubiExpression } from "./CubiSprite";
import { FlagSprite } from "./FlagSprite";
import { ItemSprite } from "./ItemSprite";
import { Tile } from "./Tile";

export type CubiMood = "idle" | "bump" | "splash" | "dizzy" | "happy";

const ARROW_ROTATION: Record<Direction, number> = { N: 0, E: 90, S: 180, W: 270 };

/**
 * Grid world: tiles (SVG), goal flag, items and Cubi. Cubi glides between cells with CSS
 * transitions; `stepMs` sets how fast. A yellow arrow shows where Cubi is facing.
 */
export function WorldView({
  world,
  goals,
  stepMs,
  mood = "idle",
  cellSize = 80,
}: {
  world: WorldState;
  goals: Goal[];
  stepMs: number;
  mood?: CubiMood;
  cellSize?: number;
}) {
  const width = world.width * cellSize;
  const height = world.height * cellSize;
  const pos = (x: number, y: number) => ({
    left: x * cellSize,
    top: y * cellSize,
    width: cellSize,
    height: cellSize,
  });
  const expression: CubiExpression =
    mood === "happy"
      ? "celebrating"
      : mood === "dizzy" || mood === "splash"
        ? "dizzy"
        : mood === "bump"
          ? "thinking"
          : "happy";
  const transition = `left ${stepMs * 0.8}ms ease-in-out, top ${stepMs * 0.8}ms ease-in-out`;

  return (
    <div
      className="relative overflow-hidden rounded-2xl border-4 border-ink/70 shadow-[0_8px_0_0_rgba(19,41,61,0.3)]"
      style={{ width: width + 8, height: height + 8 }}
      data-testid="world"
      data-cubi={`${world.cubi.x},${world.cubi.y},${world.cubi.dir}`}
    >
      <svg
        viewBox={`0 0 ${world.width * 16} ${world.height * 16}`}
        width={width}
        height={height}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {world.tiles.map((row, y) =>
          [...row].map((char, x) =>
            isTileChar(char) ? <Tile key={`${x}-${y}`} tile={char} x={x} y={y} /> : null,
          ),
        )}
      </svg>
      {goals.map((goal, i) =>
        goal.type === "reach" ? (
          <div
            key={`goal-${i}`}
            className="absolute flex items-center justify-center"
            style={pos(goal.x, goal.y)}
          >
            <FlagSprite size={cellSize * 0.85} />
          </div>
        ) : null,
      )}
      {world.items.map((item) => (
        <div
          key={`${item.type}-${item.x}-${item.y}`}
          className="absolute flex items-center justify-center"
          style={pos(item.x, item.y)}
          data-testid={`item-${item.x}-${item.y}`}
        >
          <ItemSprite type={item.type} size={cellSize * 0.6} />
        </div>
      ))}
      <div
        className="absolute flex items-center justify-center"
        style={{ ...pos(world.cubi.x, world.cubi.y), transition }}
      >
        <span
          className="absolute flex items-start justify-center"
          style={{
            inset: -cellSize * 0.12,
            transform: `rotate(${ARROW_ROTATION[world.cubi.dir]}deg)`,
            transition: `transform ${stepMs * 0.6}ms ease-in-out`,
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 10 6" width={cellSize * 0.32} height={cellSize * 0.2}>
            <polygon points="5,0 10,6 0,6" fill="#ffd23f" stroke="#13293d" strokeWidth={0.8} />
          </svg>
        </span>
        <span
          className={`block ${
            mood === "bump"
              ? "animate-shake"
              : mood === "dizzy"
                ? "animate-cubi-spin"
                : mood === "happy"
                  ? "animate-cubi-jump"
                  : mood === "splash"
                    ? "translate-y-2 scale-75 opacity-70 transition-transform"
                    : ""
          }`}
        >
          <CubiSprite expression={expression} size={cellSize * 0.72} />
        </span>
      </div>
    </div>
  );
}
