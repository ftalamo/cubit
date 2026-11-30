import { createWorld, type CubiState, type Item, type WorldState } from "@/core/world";

/** Builds a world from rows of tiles; Cubi defaults to (0,0) facing east. */
export function world(
  tiles: string[],
  cubi: Partial<CubiState> = {},
  items: Item[] = [],
): WorldState {
  return createWorld({
    grid: { width: tiles[0]?.length ?? 0, height: tiles.length, tiles },
    cubi: { x: 0, y: 0, dir: "E", ...cubi },
    items,
  });
}
