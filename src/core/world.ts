import type { BlockType, Direction } from "./ast";

/**
 * Grid legend (one character per tile, rows top to bottom, y grows downwards):
 *  G grass · D dirt · A sand · P plank (bridge) · H house (home) — walkable floor
 *  S stone · T tree · O wood log — solid blocks (mining one leaves dirt)
 *  W water — Cubi falls in if it walks onto it
 */
export const TILE_LEGEND = {
  G: { kind: "floor", block: "grass" },
  D: { kind: "floor", block: "dirt" },
  A: { kind: "floor", block: "sand" },
  P: { kind: "floor", block: "plank" },
  H: { kind: "floor", block: null },
  S: { kind: "solid", block: "stone" },
  T: { kind: "solid", block: null },
  O: { kind: "solid", block: "wood" },
  W: { kind: "water", block: "water" },
} as const satisfies Record<
  string,
  { kind: "floor" | "solid" | "water"; block: Exclude<BlockType, "gem" | "apple"> | null }
>;

export type TileChar = keyof typeof TILE_LEGEND;
export type TileKind = (typeof TILE_LEGEND)[TileChar]["kind"];
export type ItemType = "apple" | "gem";

export interface Position {
  x: number;
  y: number;
}

export interface CubiState extends Position {
  dir: Direction;
}

export interface Item extends Position {
  type: ItemType;
}

export interface GridSpec {
  width: number;
  height: number;
  tiles: string[];
}

/** Immutable world snapshot. Every interpreter step produces a new one. */
export interface WorldState {
  readonly width: number;
  readonly height: number;
  readonly tiles: readonly string[];
  readonly cubi: Readonly<CubiState>;
  readonly items: readonly Readonly<Item>[];
  readonly inventory: Readonly<Record<ItemType, number>>;
  readonly vars: Readonly<Record<string, number>>;
}

export interface WorldSpec {
  grid: GridSpec;
  cubi: CubiState;
  items?: Item[];
}

const BLOCK_TO_TILE: Record<Exclude<BlockType, "gem" | "apple">, TileChar> = {
  grass: "G",
  dirt: "D",
  sand: "A",
  plank: "P",
  stone: "S",
  wood: "O",
  water: "W",
};

export function isTileChar(char: string): char is TileChar {
  return Object.prototype.hasOwnProperty.call(TILE_LEGEND, char);
}

export function tileForBlock(block: Exclude<BlockType, "gem" | "apple">): TileChar {
  return BLOCK_TO_TILE[block];
}

/** Validates a world spec. Returns a list of problems (empty = valid). */
export function validateWorldSpec(spec: WorldSpec): string[] {
  const { grid } = spec;
  const problems: string[] = [];
  if (grid.width < 1 || grid.height < 1) problems.push("grid must be at least 1×1");
  if (grid.tiles.length !== grid.height) {
    problems.push(`expected ${grid.height} rows, got ${grid.tiles.length}`);
  }
  grid.tiles.forEach((row, y) => {
    if (row.length !== grid.width)
      problems.push(`row ${y} has ${row.length} tiles, expected ${grid.width}`);
    for (const char of row) {
      if (!isTileChar(char)) problems.push(`row ${y} has unknown tile "${char}"`);
    }
  });
  if (problems.length > 0) return problems;

  const world = createWorld(spec);
  if (!inBounds(world, spec.cubi)) problems.push("cubi starts outside the grid");
  else if (tileKindAt(world, spec.cubi) !== "floor")
    problems.push("cubi starts on a non-walkable tile");
  for (const item of spec.items ?? []) {
    if (!inBounds(world, item))
      problems.push(`item ${item.type} at ${item.x},${item.y} is outside the grid`);
    else if (tileKindAt(world, item) !== "floor") {
      problems.push(`item ${item.type} at ${item.x},${item.y} is not on walkable floor`);
    }
  }
  return problems;
}

/** Builds the initial world. Assumes the spec is valid (see validateWorldSpec). */
export function createWorld(spec: WorldSpec): WorldState {
  return {
    width: spec.grid.width,
    height: spec.grid.height,
    tiles: [...spec.grid.tiles],
    cubi: { ...spec.cubi },
    items: (spec.items ?? []).map((item) => ({ ...item })),
    inventory: { apple: 0, gem: 0 },
    vars: {},
  };
}

export function inBounds(world: Pick<WorldState, "width" | "height">, pos: Position): boolean {
  return pos.x >= 0 && pos.y >= 0 && pos.x < world.width && pos.y < world.height;
}

/** Tile at a position, or undefined when outside the grid. */
export function tileAt(world: WorldState, pos: Position): TileChar | undefined {
  if (!inBounds(world, pos)) return undefined;
  const char = world.tiles[pos.y]?.[pos.x];
  return char !== undefined && isTileChar(char) ? char : undefined;
}

export function tileKindAt(world: WorldState, pos: Position): TileKind | undefined {
  const tile = tileAt(world, pos);
  return tile === undefined ? undefined : TILE_LEGEND[tile].kind;
}

const DELTAS: Record<Direction, Position> = {
  N: { x: 0, y: -1 },
  E: { x: 1, y: 0 },
  S: { x: 0, y: 1 },
  W: { x: -1, y: 0 },
};

const CLOCKWISE: Direction[] = ["N", "E", "S", "W"];

export function aheadOf(cubi: CubiState): Position {
  const delta = DELTAS[cubi.dir];
  return { x: cubi.x + delta.x, y: cubi.y + delta.y };
}

export function turnDirection(dir: Direction, side: "left" | "right"): Direction {
  const index = CLOCKWISE.indexOf(dir);
  const offset = side === "right" ? 1 : 3;
  return CLOCKWISE[(index + offset) % 4] as Direction;
}

export function itemAt(world: WorldState, pos: Position): Readonly<Item> | undefined {
  return world.items.find((item) => item.x === pos.x && item.y === pos.y);
}

/** Returns a new world with one tile replaced. */
export function withTile(world: WorldState, pos: Position, tile: TileChar): WorldState {
  const tiles = world.tiles.map((row, y) =>
    y === pos.y ? row.slice(0, pos.x) + tile + row.slice(pos.x + 1) : row,
  );
  return { ...world, tiles };
}
