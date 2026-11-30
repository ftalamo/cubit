/**
 * Cubi — original turquoise cube robot with a screen face and an antenna light.
 * Drawn on a 16×16 pixel grid with SVG rects (no external assets).
 * Four expressions: happy, thinking, dizzy, celebrating.
 */
import type { AvatarId } from "@/lib/save/saveData";

export type CubiExpression = "happy" | "thinking" | "dizzy" | "celebrating";

type Px = readonly [x: number, y: number, w?: number, h?: number];

const C = {
  outline: "#0e4f49",
  body: "#2ec4b6",
  top: "#7ee8dc",
  shade: "#16867c",
  screen: "#13293d",
  eye: "#9ff7ff",
  shine: "#ffffff",
  mouth: "#ffd23f",
  tongue: "#ff7aa2",
  glow: "#ffd23f",
  stem: "#0e4f49",
} as const;

const FACES: Record<CubiExpression, { eyes: Px[]; mouth: Px[]; shine: Px[]; tongue?: Px[] }> = {
  happy: {
    eyes: [
      [5, 8, 2, 2],
      [9, 8, 2, 2],
    ],
    shine: [
      [5, 8, 1, 1],
      [9, 8, 1, 1],
    ],
    mouth: [
      [6, 11, 4, 1],
      [5, 10, 1, 1],
      [10, 10, 1, 1],
    ],
  },
  thinking: {
    // eyes looking up-right, small flat mouth
    eyes: [
      [6, 8, 1, 2],
      [10, 8, 1, 2],
    ],
    shine: [],
    mouth: [[7, 11, 2, 1]],
  },
  dizzy: {
    // "x x" eyes and a wobbly mouth
    eyes: [
      [4, 8, 1, 1],
      [6, 8, 1, 1],
      [5, 9, 1, 1],
      [4, 10, 1, 1],
      [6, 10, 1, 1],
      [9, 8, 1, 1],
      [11, 8, 1, 1],
      [10, 9, 1, 1],
      [9, 10, 1, 1],
      [11, 10, 1, 1],
    ],
    shine: [],
    mouth: [
      [7, 11, 1, 1],
      [8, 12, 1, 1],
    ],
  },
  celebrating: {
    // "^ ^" eyes and a wide open smile
    eyes: [
      [4, 9, 1, 1],
      [5, 8, 1, 1],
      [6, 9, 1, 1],
      [9, 9, 1, 1],
      [10, 8, 1, 1],
      [11, 9, 1, 1],
    ],
    shine: [],
    tongue: [[6, 10, 4, 1]],
    mouth: [
      [6, 11, 4, 1],
      [5, 10, 1, 1],
      [10, 10, 1, 1],
    ],
  },
};

/** Body colours for the profile avatars (Cubi in different colours). */
export const AVATAR_PALETTES: Record<
  AvatarId,
  { outline: string; body: string; top: string; shade: string }
> = {
  turquesa: { outline: C.outline, body: C.body, top: C.top, shade: C.shade },
  naranjo: { outline: "#7a3a06", body: "#f4882a", top: "#ffbe7d", shade: "#c0610f" },
  morado: { outline: "#3b1d63", body: "#8e5bd6", top: "#c3a2f2", shade: "#6638a8" },
  rojo: { outline: "#6b1420", body: "#e54b5b", top: "#ff9aa5", shade: "#b32c3b" },
  amarillo: { outline: "#6b5200", body: "#f2c230", top: "#ffe58a", shade: "#c49a10" },
  verde: { outline: "#1d4d17", body: "#5cb848", top: "#a6e58f", shade: "#3d8a2f" },
};

function rects(list: readonly Px[], fill: string) {
  return list.map(([x, y, w = 1, h = 1]) => (
    <rect key={`${x}-${y}-${w}-${h}-${fill}`} x={x} y={y} width={w} height={h} fill={fill} />
  ));
}

export interface CubiSpriteProps {
  expression?: CubiExpression;
  size?: number;
  className?: string;
  title?: string;
  /** Colour variant used for profile avatars. */
  avatar?: AvatarId;
}

export function CubiSprite({
  expression = "happy",
  size = 160,
  className = "",
  title,
  avatar = "turquesa",
}: CubiSpriteProps) {
  const face = FACES[expression];
  const body = AVATAR_PALETTES[avatar];
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      data-expression={expression}
      data-avatar={avatar}
    >
      {/* antenna */}
      <rect x={7} y={2} width={2} height={2} fill={C.stem} />
      <rect x={6} y={0} width={4} height={2} fill={C.glow} />
      <rect x={6} y={0} width={1} height={1} fill={C.shine} />
      {/* body with outline, lit top face and shaded bottom (slight perspective) */}
      <rect x={1} y={4} width={14} height={11} fill={body.outline} />
      <rect x={2} y={5} width={12} height={9} fill={body.body} />
      <rect x={2} y={5} width={12} height={1} fill={body.top} />
      <rect x={2} y={13} width={12} height={1} fill={body.shade} />
      {/* screen face */}
      <rect x={3} y={7} width={10} height={6} fill={C.screen} />
      {rects(face.eyes, C.eye)}
      {rects(face.shine, C.shine)}
      {rects(face.mouth, C.mouth)}
      {rects(face.tongue ?? [], C.tongue)}
      {/* feet */}
      <rect x={3} y={15} width={3} height={1} fill={body.outline} />
      <rect x={10} y={15} width={3} height={1} fill={body.outline} />
    </svg>
  );
}
