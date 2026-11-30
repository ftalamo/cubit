import type { TileChar } from "@/core/world";

type Rect = readonly [x: number, y: number, w: number, h: number, fill: string];

const GRASS: Rect[] = [
  [0, 0, 16, 16, "#6cc76c"],
  [2, 3, 1, 1, "#5cb85c"],
  [9, 2, 1, 1, "#5cb85c"],
  [12, 9, 1, 1, "#5cb85c"],
  [5, 11, 1, 1, "#5cb85c"],
  [7, 6, 1, 1, "#7dd87d"],
  [13, 13, 1, 1, "#7dd87d"],
];

/** Top-down tiles with a slight front face on raised blocks (original voxel style). */
const TILES: Record<TileChar, Rect[]> = {
  G: GRASS,
  D: [
    [0, 0, 16, 16, "#c08452"],
    [3, 4, 2, 1, "#a86b3c"],
    [10, 9, 2, 1, "#a86b3c"],
    [6, 13, 1, 1, "#a86b3c"],
  ],
  A: [
    [0, 0, 16, 16, "#f1d58a"],
    [4, 3, 1, 1, "#d9b763"],
    [11, 7, 1, 1, "#d9b763"],
    [6, 12, 1, 1, "#d9b763"],
  ],
  P: [
    [0, 0, 16, 16, "#cf9a62"],
    [0, 4, 16, 1, "#8a5a2b"],
    [0, 9, 16, 1, "#8a5a2b"],
    [0, 14, 16, 1, "#8a5a2b"],
    [3, 1, 1, 1, "#6b4423"],
    [12, 6, 1, 1, "#6b4423"],
  ],
  H: [
    ...GRASS,
    [2, 6, 12, 9, "#f1d9a8"],
    [1, 3, 14, 4, "#c0473a"],
    [3, 1, 10, 2, "#c0473a"],
    [7, 10, 3, 5, "#7a4a26"],
    [3, 9, 3, 3, "#9ed6ff"],
  ],
  S: [
    [0, 0, 16, 16, "#7d8690"],
    [0, 0, 16, 12, "#b4bcc4"],
    [2, 2, 5, 3, "#9aa3ad"],
    [9, 6, 5, 3, "#9aa3ad"],
    [0, 12, 16, 1, "#5e666f"],
  ],
  T: [
    ...GRASS,
    [6, 10, 4, 5, "#7a4a26"],
    [2, 1, 12, 9, "#3d8b40"],
    [3, 2, 10, 3, "#5cb85c"],
    [10, 6, 2, 2, "#2f6f33"],
    [2, 10, 12, 1, "#2f6f33"],
  ],
  O: [
    [0, 0, 16, 16, "#8a5a2b"],
    [0, 0, 16, 12, "#b07a43"],
    [0, 4, 16, 1, "#8a5a2b"],
    [0, 8, 16, 1, "#8a5a2b"],
    [0, 12, 16, 1, "#6b4423"],
  ],
  W: [
    [0, 0, 16, 16, "#3a8fd9"],
    [2, 4, 5, 1, "#9ed6ff"],
    [9, 9, 5, 1, "#9ed6ff"],
    [4, 13, 4, 1, "#7cc3f5"],
  ],
};

export function Tile({ tile, x, y }: { tile: TileChar; x: number; y: number }) {
  return (
    <g
      transform={`translate(${x * 16} ${y * 16})`}
      className={tile === "W" ? "motion-safe:animate-pulse" : undefined}
    >
      {TILES[tile].map(([rx, ry, w, h, fill], i) => (
        <rect key={i} x={rx} y={ry} width={w} height={h} fill={fill} />
      ))}
      <rect
        x={0}
        y={0}
        width={16}
        height={16}
        fill="none"
        stroke="#000"
        strokeOpacity={0.06}
        strokeWidth={0.25}
      />
    </g>
  );
}
