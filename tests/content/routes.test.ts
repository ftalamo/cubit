import { describe, expect, it } from "vitest";
import { minigames } from "@/content/minigames";
import { stations } from "@/content/module0/stations";
import { appRoutes } from "@/content/routes";
import { allLevels, worlds } from "@/content/worlds";

describe("offline routes", () => {
  it("lists every page once", () => {
    const routes = appRoutes();
    expect(new Set(routes).size).toBe(routes.length);
    for (const path of ["/", "/mapa", "/isla", "/creativo", "/padres/ajustes"]) {
      expect(routes).toContain(path);
    }
    for (const s of stations) expect(routes).toContain(`/isla/${s.id}`);
    for (const w of worlds) expect(routes).toContain(`/mundo/${w.id}`);
    for (const l of allLevels) expect(routes).toContain(`/nivel/${l.id}`);
    for (const g of minigames) expect(routes).toContain(`/minijuego/${g.id}`);
  });
});
