import type { GemColor } from "@/core/activities/types";

export const GEM_COLORS: Record<GemColor, { base: string; light: string; dark: string }> = {
  red: { base: "#e5484d", light: "#ff9ea1", dark: "#a8262b" },
  blue: { base: "#3a7bd5", light: "#9cc3ff", dark: "#1f4f99" },
  green: { base: "#2fb36b", light: "#8ef0b9", dark: "#1a7a45" },
  yellow: { base: "#f4c430", light: "#fff0a8", dark: "#b98d0a" },
};

/** Faceted pixel gem. The shape is the same for every color; a letter-free mark is added
 * per color so it never depends on color alone (accessibility). */
export function GemIcon({ color, size = 56 }: { color: GemColor; size?: number }) {
  const c = GEM_COLORS[color];
  const marks: Record<GemColor, [number, number, number, number]> = {
    red: [7, 7, 2, 2],
    blue: [6, 8, 4, 1],
    green: [7, 6, 1, 4],
    yellow: [6, 6, 1, 1],
  };
  const [mx, my, mw, mh] = marks[color];
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x={4} y={2} width={8} height={2} fill={c.light} />
      <rect x={2} y={4} width={12} height={3} fill={c.base} />
      <rect x={3} y={7} width={10} height={2} fill={c.base} />
      <rect x={4} y={9} width={8} height={2} fill={c.dark} />
      <rect x={6} y={11} width={4} height={2} fill={c.dark} />
      <rect x={7} y={13} width={2} height={1} fill={c.dark} />
      <rect x={4} y={4} width={2} height={2} fill="#fff" opacity={0.7} />
      <rect x={mx} y={my} width={mw} height={mh} fill="#fff" opacity={0.85} />
    </svg>
  );
}
