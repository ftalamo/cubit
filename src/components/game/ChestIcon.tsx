import type { GemColor } from "@/core/activities/types";
import { GEM_COLORS } from "./GemIcon";

/** Chest-like box with a colored label (a gem) on the front. */
export function ChestIcon({ color, size = 96 }: { color: GemColor; size?: number }) {
  const c = GEM_COLORS[color];
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x={1} y={4} width={14} height={11} fill="#6b4423" />
      <rect x={2} y={5} width={12} height={4} fill="#b07a43" />
      <rect x={2} y={10} width={12} height={4} fill="#9a6535" />
      <rect x={1} y={9} width={14} height={1} fill="#4a2e15" />
      <rect x={6} y={7} width={4} height={5} fill={c.dark} />
      <rect x={7} y={8} width={2} height={3} fill={c.base} />
      <rect x={7} y={8} width={1} height={1} fill={c.light} />
    </svg>
  );
}
