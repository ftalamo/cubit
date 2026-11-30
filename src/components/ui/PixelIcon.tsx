type Px = readonly [x: number, y: number, w: number, h: number];

/** Small original pixel icons for the chrome (12×12 grid, currentColor). */
const ICONS = {
  home: [
    [5, 1, 2, 1],
    [4, 2, 4, 1],
    [3, 3, 6, 1],
    [2, 4, 8, 1],
    [1, 5, 10, 1],
    [2, 6, 8, 5],
  ],
  speaker: [
    [1, 4, 3, 4],
    [4, 3, 1, 6],
    [5, 2, 1, 8],
    [6, 1, 1, 10],
    [8, 4, 1, 4],
    [10, 2, 1, 8],
  ],
  muted: [
    [1, 4, 3, 4],
    [4, 3, 1, 6],
    [5, 2, 1, 8],
    [6, 1, 1, 10],
    [8, 4, 1, 1],
    [9, 5, 1, 1],
    [10, 6, 1, 1],
    [10, 4, 1, 1],
    [8, 6, 1, 1],
  ],
  book: [
    [1, 2, 4, 8],
    [7, 2, 4, 8],
    [5, 3, 2, 8],
  ],
  check: [
    [1, 6, 2, 2],
    [3, 8, 2, 2],
    [5, 6, 2, 2],
    [7, 4, 2, 2],
    [9, 2, 2, 2],
  ],
  play: [
    [3, 1, 2, 10],
    [5, 2, 2, 8],
    [7, 3, 2, 6],
    [9, 5, 1, 2],
  ],
  replay: [
    [3, 1, 6, 2],
    [1, 3, 2, 6],
    [3, 9, 6, 2],
    [9, 6, 2, 3],
    [8, 0, 1, 5],
    [9, 1, 1, 3],
  ],
  erase: [
    [1, 5, 10, 2],
    [2, 4, 1, 4],
    [3, 3, 1, 6],
  ],
  plus: [
    [5, 1, 2, 10],
    [1, 5, 10, 2],
  ],
  star: [
    [5, 0, 2, 2],
    [4, 2, 4, 1],
    [0, 3, 12, 1],
    [1, 4, 10, 1],
    [2, 5, 8, 1],
    [3, 6, 6, 1],
    [2, 7, 8, 1],
    [2, 8, 3, 1],
    [7, 8, 3, 1],
    [1, 9, 3, 1],
    [8, 9, 3, 1],
    [1, 10, 2, 1],
    [9, 10, 2, 1],
  ],
  bubble: [
    [2, 1, 8, 1],
    [1, 2, 10, 6],
    [2, 8, 8, 1],
    [3, 9, 2, 2],
    [2, 11, 1, 1],
  ],
  lock: [
    [3, 1, 6, 1],
    [2, 2, 2, 3],
    [8, 2, 2, 3],
    [1, 5, 10, 6],
  ],
  sparkle: [
    [5, 0, 2, 12],
    [0, 5, 12, 2],
    [3, 3, 6, 6],
  ],
} satisfies Record<string, readonly Px[]>;

export type IconName = keyof typeof ICONS;

export function PixelIcon({ name, size = 32 }: { name: IconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 12 12"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      fill="currentColor"
    >
      {ICONS[name].map(([x, y, w, h]) => (
        <rect key={`${x}-${y}-${w}-${h}`} x={x} y={y} width={w} height={h} />
      ))}
    </svg>
  );
}
