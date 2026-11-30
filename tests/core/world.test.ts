import { describe, expect, it } from "vitest";
import {
  aheadOf,
  createWorld,
  inBounds,
  isTileChar,
  itemAt,
  tileAt,
  tileForBlock,
  tileKindAt,
  turnDirection,
  validateWorldSpec,
  withTile,
} from "@/core/world";
import { world } from "./helpers";

describe("world", () => {
  it("validates a correct spec", () => {
    expect(
      validateWorldSpec({
        grid: { width: 2, height: 1, tiles: ["GH"] },
        cubi: { x: 0, y: 0, dir: "E" },
        items: [{ x: 1, y: 0, type: "gem" }],
      }),
    ).toEqual([]);
  });

  it("reports malformed grids", () => {
    const problems = validateWorldSpec({
      grid: { width: 3, height: 2, tiles: ["GG", "GX?"] },
      cubi: { x: 0, y: 0, dir: "E" },
    });
    expect(problems).toEqual(
      expect.arrayContaining([
        "row 0 has 2 tiles, expected 3",
        'row 1 has unknown tile "X"',
        'row 1 has unknown tile "?"',
      ]),
    );
    expect(
      validateWorldSpec({
        grid: { width: 0, height: 1, tiles: [""] },
        cubi: { x: 0, y: 0, dir: "E" },
      }),
    ).toContain("grid must be at least 1×1");
    expect(
      validateWorldSpec({
        grid: { width: 1, height: 2, tiles: ["G"] },
        cubi: { x: 0, y: 0, dir: "E" },
      }),
    ).toContain("expected 2 rows, got 1");
  });

  it("reports bad starting positions and items", () => {
    const grid = { width: 2, height: 1, tiles: ["TW"] };
    expect(validateWorldSpec({ grid, cubi: { x: 5, y: 0, dir: "E" } })).toEqual([
      "cubi starts outside the grid",
    ]);
    expect(
      validateWorldSpec({
        grid,
        cubi: { x: 0, y: 0, dir: "E" },
        items: [
          { x: 1, y: 0, type: "apple" },
          { x: 9, y: 9, type: "gem" },
        ],
      }),
    ).toEqual([
      "cubi starts on a non-walkable tile",
      "item apple at 1,0 is not on walkable floor",
      "item gem at 9,9 is outside the grid",
    ]);
  });

  it("reads tiles, kinds, bounds and items", () => {
    const w = world(["GS", "WH"], {}, [{ x: 1, y: 1, type: "apple" }]);
    expect(tileAt(w, { x: 1, y: 0 })).toBe("S");
    expect(tileAt(w, { x: 2, y: 0 })).toBeUndefined();
    expect(tileKindAt(w, { x: 0, y: 1 })).toBe("water");
    expect(tileKindAt(w, { x: 1, y: 1 })).toBe("floor");
    expect(tileKindAt(w, { x: -1, y: 0 })).toBeUndefined();
    expect(inBounds(w, { x: 1, y: 1 })).toBe(true);
    expect(inBounds(w, { x: 0, y: -1 })).toBe(false);
    expect(itemAt(w, { x: 1, y: 1 })?.type).toBe("apple");
    expect(itemAt(w, { x: 0, y: 0 })).toBeUndefined();
    expect(isTileChar("G")).toBe(true);
    expect(isTileChar("Z")).toBe(false);
    expect(tileForBlock("plank")).toBe("P");
  });

  it("computes the tile ahead and turns", () => {
    expect(aheadOf({ x: 2, y: 2, dir: "N" })).toEqual({ x: 2, y: 1 });
    expect(aheadOf({ x: 2, y: 2, dir: "E" })).toEqual({ x: 3, y: 2 });
    expect(aheadOf({ x: 2, y: 2, dir: "S" })).toEqual({ x: 2, y: 3 });
    expect(aheadOf({ x: 2, y: 2, dir: "W" })).toEqual({ x: 1, y: 2 });
    expect(turnDirection("N", "left")).toBe("W");
    expect(turnDirection("W", "right")).toBe("N");
  });

  it("replaces tiles immutably and copies the spec", () => {
    const tiles = ["GGG"];
    const w = createWorld({ grid: { width: 3, height: 1, tiles }, cubi: { x: 0, y: 0, dir: "E" } });
    const changed = withTile(w, { x: 1, y: 0 }, "P");
    expect(changed.tiles).toEqual(["GPG"]);
    expect(w.tiles).toEqual(["GGG"]);
    expect(w.tiles).not.toBe(tiles);
  });
});
