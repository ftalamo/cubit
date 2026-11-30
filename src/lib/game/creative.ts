import type { Direction } from "@/core/ast";
import {
  TILE_LEGEND,
  type CubiState,
  type Item,
  type ItemType,
  type TileChar,
  type WorldSpec,
} from "@/core/world";

/** What the child can paint in creative mode. */
export type Brush =
  { kind: "tile"; tile: TileChar } | { kind: "item"; item: ItemType } | { kind: "cubi" };

export const CREATIVE_SIZE = 8;

export interface CreativeWorld {
  tiles: string[];
  cubi: CubiState;
  items: Item[];
}

export function emptyCreativeWorld(size = CREATIVE_SIZE): CreativeWorld {
  return {
    tiles: Array.from({ length: size }, () => "G".repeat(size)),
    cubi: { x: 0, y: 0, dir: "E" },
    items: [],
  };
}

export function toWorldSpec(world: CreativeWorld): WorldSpec {
  const size = world.tiles.length;
  return {
    grid: { width: size, height: size, tiles: world.tiles },
    cubi: world.cubi,
    items: world.items,
  };
}

const isFloor = (tile: string | undefined) =>
  tile !== undefined && tile in TILE_LEGEND && TILE_LEGEND[tile as TileChar].kind === "floor";

const NEXT_DIR: Record<Direction, Direction> = { N: "E", E: "S", S: "W", W: "N" };

export type PaintResult = { world: CreativeWorld; changed: boolean; blocked?: boolean };

/**
 * Applies a brush to one cell (pure). Rules: Cubi and items only stand on walkable floor;
 * solid or water tiles can't be painted under Cubi; painting a non-floor tile removes items;
 * tapping Cubi with the Cubi brush turns it; an item brush toggles that item.
 */
export function paint(world: CreativeWorld, x: number, y: number, brush: Brush): PaintResult {
  const row = world.tiles[y];
  if (row === undefined || x < 0 || x >= row.length) return { world, changed: false };
  const tile = row[x];
  const isCubi = world.cubi.x === x && world.cubi.y === y;

  if (brush.kind === "cubi") {
    if (isCubi)
      return {
        world: { ...world, cubi: { ...world.cubi, dir: NEXT_DIR[world.cubi.dir] } },
        changed: true,
      };
    if (!isFloor(tile)) return { world, changed: false, blocked: true };
    return { world: { ...world, cubi: { ...world.cubi, x, y } }, changed: true };
  }

  if (brush.kind === "item") {
    if (!isFloor(tile)) return { world, changed: false, blocked: true };
    const existing = world.items.find((it) => it.x === x && it.y === y);
    const items = world.items.filter((it) => it !== existing);
    if (existing?.type !== brush.item) items.push({ x, y, type: brush.item });
    return { world: { ...world, items }, changed: true };
  }

  if (tile === brush.tile) return { world, changed: false };
  const floor = TILE_LEGEND[brush.tile].kind === "floor";
  if (!floor && isCubi) return { world, changed: false, blocked: true };
  const tiles = world.tiles.map((r, ry) =>
    ry === y ? r.slice(0, x) + brush.tile + r.slice(x + 1) : r,
  );
  const items = floor ? world.items : world.items.filter((it) => !(it.x === x && it.y === y));
  return { world: { ...world, tiles, items }, changed: true };
}
