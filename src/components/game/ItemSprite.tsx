import type { ItemType } from "@/core/world";
import { GemIcon } from "./GemIcon";

/** Pixel apple (original) or gem, sized to a grid cell. */
export function ItemSprite({ type, size }: { type: ItemType; size: number }) {
  if (type === "gem") return <GemIcon color="blue" size={size} />;
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x={7} y={1} width={2} height={3} fill="#7a4a26" />
      <rect x={9} y={2} width={3} height={2} fill="#3d8b40" />
      <rect x={3} y={5} width={10} height={8} fill="#e5484d" />
      <rect x={4} y={4} width={3} height={1} fill="#e5484d" />
      <rect x={9} y={4} width={3} height={1} fill="#e5484d" />
      <rect x={4} y={13} width={8} height={1} fill="#a8262b" />
      <rect x={4} y={6} width={2} height={3} fill="#ff9ea1" />
    </svg>
  );
}
