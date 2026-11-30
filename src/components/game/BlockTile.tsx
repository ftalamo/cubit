import type { BlockPic } from "@/content/module0/pictures";

type Rect = readonly [x: number, y: number, w: number, h: number, fill: string];

/** Original 16×16 voxel tiles: flat faces, darker front edge, a few texture pixels. */
const TILES: Record<BlockPic, Rect[]> = {
  grass: [
    [0, 0, 16, 16, "#a86b3c"],
    [0, 0, 16, 5, "#5cb85c"],
    [0, 5, 16, 1, "#3d8b40"],
    [2, 5, 2, 2, "#5cb85c"],
    [9, 5, 3, 2, "#5cb85c"],
    [0, 0, 16, 1, "#7dd87d"],
    [4, 10, 2, 2, "#7a4a26"],
    [11, 12, 2, 1, "#7a4a26"],
  ],
  dirt: [
    [0, 0, 16, 16, "#a86b3c"],
    [0, 0, 16, 1, "#c08452"],
    [3, 4, 2, 2, "#7a4a26"],
    [10, 8, 2, 2, "#7a4a26"],
    [6, 12, 2, 1, "#7a4a26"],
  ],
  stone: [
    [0, 0, 16, 16, "#9aa3ad"],
    [0, 0, 16, 1, "#c3cad1"],
    [2, 3, 5, 3, "#7d8690"],
    [9, 8, 5, 3, "#7d8690"],
    [3, 11, 3, 2, "#b4bcc4"],
  ],
  sand: [
    [0, 0, 16, 16, "#f1d58a"],
    [0, 0, 16, 1, "#fbe9b5"],
    [3, 4, 1, 1, "#d9b763"],
    [10, 6, 1, 1, "#d9b763"],
    [6, 11, 1, 1, "#d9b763"],
    [13, 13, 1, 1, "#d9b763"],
  ],
  water: [
    [0, 0, 16, 16, "#3a8fd9"],
    [0, 0, 16, 1, "#7cc3f5"],
    [2, 4, 4, 1, "#9ed6ff"],
    [9, 8, 5, 1, "#9ed6ff"],
    [4, 12, 4, 1, "#9ed6ff"],
  ],
  wood: [
    [0, 0, 16, 16, "#b07a43"],
    [0, 0, 16, 1, "#cf9a62"],
    [0, 5, 16, 1, "#8a5a2b"],
    [0, 10, 16, 1, "#8a5a2b"],
    [5, 1, 1, 4, "#8a5a2b"],
    [11, 6, 1, 4, "#8a5a2b"],
    [7, 11, 1, 5, "#8a5a2b"],
  ],
};

export function BlockTile({ block, size = 64 }: { block: BlockPic; size?: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="rounded-sm"
    >
      {TILES[block].map(([x, y, w, h, fill]) => (
        <rect key={`${x}-${y}-${w}-${h}-${fill}`} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
      <rect x={0} y={15} width={16} height={1} fill="#000" opacity={0.15} />
    </svg>
  );
}
