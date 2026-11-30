import { describe, expect, it } from "vitest";
import { createWorld, validateWorldSpec } from "@/core/world";
import { emptyCreativeWorld, paint, toWorldSpec } from "@/lib/game/creative";

describe("creative mode painting", () => {
  const start = emptyCreativeWorld(4);

  it("starts as a valid all-grass world with Cubi in the corner", () => {
    expect(validateWorldSpec(toWorldSpec(start))).toEqual([]);
    expect(createWorld(toWorldSpec(start)).width).toBe(4);
  });

  it("paints tiles and ignores taps outside the grid or repeating the same tile", () => {
    const { world, changed } = paint(start, 2, 1, { kind: "tile", tile: "W" });
    expect(changed).toBe(true);
    expect(world.tiles[1]).toBe("GGWG");
    expect(paint(world, 2, 1, { kind: "tile", tile: "W" }).changed).toBe(false);
    expect(paint(start, 9, 0, { kind: "tile", tile: "S" }).changed).toBe(false);
    expect(paint(start, 0, 9, { kind: "tile", tile: "S" }).changed).toBe(false);
  });

  it("never puts Cubi or items on solid blocks or water", () => {
    expect(paint(start, 0, 0, { kind: "tile", tile: "S" })).toMatchObject({
      changed: false,
      blocked: true,
    });
    const water = paint(start, 1, 0, { kind: "tile", tile: "W" }).world;
    expect(paint(water, 1, 0, { kind: "cubi" })).toMatchObject({ changed: false, blocked: true });
    expect(paint(water, 1, 0, { kind: "item", item: "gem" })).toMatchObject({
      changed: false,
      blocked: true,
    });
  });

  it("moves and turns Cubi", () => {
    const moved = paint(start, 2, 2, { kind: "cubi" }).world;
    expect(moved.cubi).toEqual({ x: 2, y: 2, dir: "E" });
    const turned = paint(moved, 2, 2, { kind: "cubi" }).world;
    expect(turned.cubi.dir).toBe("S");
  });

  it("toggles items, swaps their type, and removes them under new solid tiles", () => {
    const apple = paint(start, 1, 1, { kind: "item", item: "apple" }).world;
    expect(apple.items).toEqual([{ x: 1, y: 1, type: "apple" }]);
    expect(paint(apple, 1, 1, { kind: "item", item: "apple" }).world.items).toEqual([]);
    expect(paint(apple, 1, 1, { kind: "item", item: "gem" }).world.items).toEqual([
      { x: 1, y: 1, type: "gem" },
    ]);
    expect(paint(apple, 1, 1, { kind: "tile", tile: "T" }).world.items).toEqual([]);
    expect(paint(apple, 1, 1, { kind: "tile", tile: "D" }).world.items).toHaveLength(1);
    expect(
      validateWorldSpec(toWorldSpec(paint(apple, 1, 1, { kind: "tile", tile: "T" }).world)),
    ).toEqual([]);
  });
});

describe("minigames content", async () => {
  const { minigames, minigameOf } = await import("@/content/minigames");
  const { validateActivity, evaluate } = await import("@/core/activities/evaluate");
  const { getPicture } = await import("@/content/module0/pictures");

  it("has one minigame per world, all valid and answerable", () => {
    expect(minigames.map((m) => m.worldId)).toEqual(["w1", "w2", "w3"]);
    expect(minigameOf("w2")?.id).toBe("patrones");
    expect(minigameOf("zz")).toBeUndefined();
    for (const game of minigames) {
      expect(game.activities.length).toBeGreaterThanOrEqual(3);
      for (const a of game.activities) {
        expect(validateActivity(a)).toEqual([]);
        expect(evaluate(a, a.answer).correct).toBe(true);
        expect(a.stationId).toBe(game.id);
        const pics = JSON.stringify(a.payload).match(/"pic":"([^"]+)"/g) ?? [];
        for (const p of pics) expect(getPicture(p.slice(7, -1)), p).toBeDefined();
      }
    }
  });
});
