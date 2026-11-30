import { minigames } from "./minigames";
import { stations } from "./module0/stations";
import { allLevels, worlds } from "./worlds";

/**
 * Every page of the game, for the offline service worker's precache
 * (scripts/build-sw.ts). The parents area is included so settings work offline too.
 */
export function appRoutes(): string[] {
  return [
    "/",
    "/mapa",
    "/isla",
    "/isla/libro",
    ...stations.map((s) => `/isla/${s.id}`),
    ...worlds.map((w) => `/mundo/${w.id}`),
    ...allLevels.map((l) => `/nivel/${l.id}`),
    ...minigames.map((g) => `/minijuego/${g.id}`),
    "/creativo",
    "/padres",
    "/padres/ajustes",
    "/padres/guia",
  ];
}
