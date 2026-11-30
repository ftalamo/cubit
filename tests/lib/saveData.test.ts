import { describe, expect, it } from "vitest";
import {
  LEGACY_KEYS,
  MAX_PROFILES,
  activeData,
  activeProfile,
  addProfile,
  checkGateAnswer,
  defaultSave,
  gateQuestion,
  markAnimated,
  migrateLegacy,
  module0Completed,
  parseBackup,
  parseSave,
  recordResult,
  removeProfile,
  resetProfileProgress,
  selectProfile,
  serializeBackup,
  setCreative,
  tickSession,
  unlockSession,
  updateProfile,
} from "@/lib/save/saveData";

const NOW = "2026-11-30T10:00:00.000Z";

describe("save data", () => {
  it("starts with one profile and default settings", () => {
    const save = defaultSave();
    expect(save.profiles).toHaveLength(1);
    expect(activeProfile(save).name).toBe("Jugador 1");
    expect(save.settings).toMatchObject({ mode: "icons", sessionMinutes: 0, sfx: true });
    expect(parseSave(JSON.parse(JSON.stringify(save)))).toEqual(save);
  });

  it("records only improvements, per profile", () => {
    let save = recordResult(defaultSave(), "w1-l1", 2, 6, NOW);
    expect(activeData(save).progress["w1-l1"]).toEqual({
      stars: 2,
      bestBlocks: 6,
      completedAt: NOW,
    });
    expect(recordResult(save, "w1-l1", 1, 3, NOW)).toBe(save);
    save = recordResult(save, "w1-l1", 3, 5, NOW);
    expect(activeData(save).progress["w1-l1"].stars).toBe(3);

    save = addProfile(save, "  Ana   María  ", "morado");
    expect(activeProfile(save)).toMatchObject({ id: "p2", name: "Ana María", avatar: "morado" });
    expect(activeData(save).progress).toEqual({});
    save = selectProfile(save, "p1");
    expect(activeData(save).progress["w1-l1"].stars).toBe(3);
    expect(selectProfile(save, "nope")).toBe(save);
  });

  it("limits profiles to three and never removes the last one", () => {
    let save = defaultSave();
    save = addProfile(save, "", "rojo");
    save = addProfile(save, "C", "verde");
    expect(save.profiles.map((p) => p.name)).toEqual(["Jugador 1", "Jugador 2", "C"]);
    expect(addProfile(save, "D", "rojo")).toBe(save);
    expect(save.profiles).toHaveLength(MAX_PROFILES);

    save = removeProfile(save, "p3");
    expect(save.activeProfileId).toBe("p1");
    expect(save.data.p3).toBeUndefined();
    save = removeProfile(save, "p2");
    expect(removeProfile(save, "p1")).toBe(save);
    expect(removeProfile(save, "ghost")).toBe(save);
    expect(addProfile(save, "E", "rojo").activeProfileId).toBe("p2");
  });

  it("updates and resets profiles", () => {
    let save = recordResult(defaultSave(), "w1-l1", 3, 4, NOW);
    save = updateProfile(save, "p1", { name: "   ", avatar: "amarillo", skipModule0: true });
    expect(activeProfile(save)).toMatchObject({
      name: "Jugador 1",
      avatar: "amarillo",
      skipModule0: true,
    });
    save = updateProfile(save, "p1", { name: "Tomás" });
    expect(activeProfile(save).name).toBe("Tomás");
    save = resetProfileProgress(save, "p1");
    expect(activeData(save).progress).toEqual({});
    expect(resetProfileProgress(save, "ghost")).toBe(save);
  });

  it("tracks Module 0, island animations and the creative world", () => {
    let save = recordResult(defaultSave(), "m0-s1", 3, 0, NOW);
    save = recordResult(save, "w1-l1", 1, 0, NOW);
    expect(module0Completed(activeData(save))).toEqual(["s1"]);
    save = markAnimated(markAnimated(save, [1, 2]), [2, 3]);
    expect(activeData(save).animatedStages).toEqual([1, 2, 3]);
    save = setCreative(save, { chips: [{ uid: "a", command: "move" }] });
    expect(activeData(save).creative.chips).toHaveLength(1);
    expect(activeData(save).creative.world.tiles).toHaveLength(8);
  });

  it("rejects things that are not a save and repairs broken parts", () => {
    expect(parseSave(null)).toBeUndefined();
    expect(parseSave({ version: 2, profiles: [] })).toBeUndefined();
    expect(parseSave({ version: 1, profiles: [{ id: "bad id!" }] })).toBeUndefined();
    expect(parseBackup("not json")).toBeUndefined();

    const repaired = parseSave({
      version: 1,
      profiles: [
        { id: "p1", name: 42, avatar: "dragon" },
        { id: "p1", name: "dup" },
        { id: "p2", name: "B", avatar: "rojo", skipModule0: true },
        { id: "p3" },
        { id: "p4" },
      ],
      activeProfileId: "ghost",
      data: {
        p1: {
          progress: {
            ok: { stars: 2, bestBlocks: 3.7, completedAt: NOW },
            badStars: { stars: 7 },
            "<script>": { stars: 1 },
            noBlocks: { stars: 1, bestBlocks: -1, completedAt: 3 },
            notObj: 5,
          },
          animatedStages: [1, 1, -3, "x", 2],
          creative: {
            world: {
              tiles: Array.from({ length: 8 }, () => "GGGGWWSS"),
              cubi: { x: 2, y: 3, dir: "N" },
              items: [{ x: 1, y: 1, type: "gem" }, { x: 99, y: 1, type: "gem" }, "x"],
            },
            chips: [
              { uid: "a", command: "repeat", times: 99, body: [{ uid: "b", command: "move" }] },
              { uid: "c", command: "place", block: "stone" },
              { uid: "d", command: "place", block: "lava" },
              { uid: "e", command: "hack" },
              { command: "move" },
            ],
          },
        },
        p2: { creative: { world: { tiles: ["XYZ"], cubi: { x: -1 } } } },
        p3: "nonsense",
      },
      settings: {
        mode: "java",
        voice: 5,
        speechRate: 9,
        sessionMinutes: 15,
        sfx: "no",
        muted: true,
      },
      session: { usedMs: -5, lastTickAt: "x", locked: true },
    });
    expect(repaired).toBeDefined();
    const save = repaired!;
    expect(save.profiles.map((p) => [p.id, p.name, p.avatar])).toEqual([
      ["p1", "Jugador 1", "turquesa"],
      ["p2", "B", "rojo"],
      ["p3", "Jugador 3", "turquesa"],
    ]);
    expect(save.profiles[1].skipModule0).toBe(true);
    expect(save.activeProfileId).toBe("p1");
    const p1 = save.data.p1;
    expect(p1.progress).toEqual({
      ok: { stars: 2, bestBlocks: 3, completedAt: NOW },
      noBlocks: { stars: 1, bestBlocks: 0, completedAt: "" },
    });
    expect(p1.animatedStages).toEqual([1, 2]);
    expect(p1.creative.world.cubi).toEqual({ x: 2, y: 3, dir: "N" });
    expect(p1.creative.world.items).toEqual([{ x: 1, y: 1, type: "gem" }]);
    expect(p1.creative.chips).toEqual([
      { uid: "a", command: "repeat", times: 5, body: [{ uid: "b", command: "move" }] },
      { uid: "c", command: "place", block: "stone" },
      { uid: "d", command: "place" },
    ]);
    expect(save.data.p2.creative.world.tiles[0]).toBe("GGGGGGGG");
    expect(save.data.p2.creative.world.cubi).toEqual({ x: 0, y: 0, dir: "E" });
    expect(save.data.p3.progress).toEqual({});
    expect(save.settings).toEqual({
      mode: "java",
      voice: "",
      speechRate: 0.9,
      sessionMinutes: 15,
      sfx: true,
      muted: true,
    });
    expect(save.session).toEqual({ usedMs: 0, lastTickAt: 0, locked: true });
    expect(
      parseSave({ version: 1, profiles: [{ id: "p1" }], settings: "x", data: 1 })?.settings.mode,
    ).toBe("icons");
  });

  it("exports a backup without the session lock and imports it back", () => {
    const save = { ...recordResult(defaultSave(), "w2-l3", 3, 4, NOW) };
    save.session = { usedMs: 5, lastTickAt: 9, locked: true };
    const text = serializeBackup(save);
    const back = parseBackup(text)!;
    expect(back.session.locked).toBe(false);
    expect(activeData(back).progress["w2-l3"].stars).toBe(3);
  });

  it("migrates the pre-profile stores into Jugador 1", () => {
    expect(migrateLegacy(() => null)).toBeUndefined();
    const store: Record<string, string> = {
      [LEGACY_KEYS.levels]: JSON.stringify({
        state: { best: { "w1-l1": { stars: 3, bestBlocks: 4, completedAt: NOW } } },
        version: 1,
      }),
      [LEGACY_KEYS.module0]: JSON.stringify({
        state: { completed: ["s1", "final", 7], animatedStages: [1, 2] },
        version: 1,
      }),
      [LEGACY_KEYS.creative]: "{broken",
      [LEGACY_KEYS.audio]: JSON.stringify({ state: { muted: true }, version: 1 }),
    };
    const save = migrateLegacy((k) => store[k] ?? null)!;
    const data = activeData(save);
    expect(data.progress["w1-l1"].stars).toBe(3);
    expect(module0Completed(data).sort()).toEqual(["final", "s1"]);
    expect(data.animatedStages).toEqual([1, 2]);
    expect(data.creative.chips).toEqual([]);
    expect(save.settings.muted).toBe(true);

    const onlyAudio = migrateLegacy((k) => (k === LEGACY_KEYS.audio ? '"x"' : null))!;
    expect(onlyAudio.settings.muted).toBe(false);
  });

  it("counts session time and locks at the limit", () => {
    const start = { usedMs: 0, lastTickAt: 0, locked: false };
    let s = tickSession(start, 1_000_000, 10);
    expect(s).toEqual({ usedMs: 0, lastTickAt: 1_000_000, locked: false });
    s = tickSession(s, 1_030_000, 10);
    expect(s.usedMs).toBe(30_000);
    // A long sleep counts at most one minute.
    s = tickSession(s, 1_030_000 + 20 * 60_000, 10);
    expect(s.usedMs).toBe(90_000);
    // After a long break a new session starts.
    expect(tickSession(s, s.lastTickAt + 31 * 60_000, 10).usedMs).toBe(0);
    // Clock going backwards also restarts.
    expect(tickSession(s, s.lastTickAt - 5, 10).usedMs).toBe(0);
    // Reaching the limit locks, and stays locked.
    const near = { usedMs: 10 * 60_000 - 1_000, lastTickAt: 5_000, locked: false };
    const locked = tickSession(near, 6_000, 10);
    expect(locked.locked).toBe(true);
    expect(tickSession(locked, 9_000, 10)).toBe(locked);
    expect(tickSession(near, 6_000, 0).locked).toBe(false);
    expect(unlockSession(42)).toEqual({ usedMs: 0, lastTickAt: 42, locked: false });
  });

  it("asks an adult multiplication and checks the answer", () => {
    const q = gateQuestion(() => 0.99);
    expect(q).toEqual({ a: 9, b: 9, answer: 81 });
    const low = gateQuestion(() => 0);
    expect(low.answer).toBe(36);
    expect(checkGateAnswer(q, " 81 ")).toBe(true);
    expect(checkGateAnswer(q, "80")).toBe(false);
    expect(checkGateAnswer(q, "81.0")).toBe(false);
    expect(checkGateAnswer(q, "")).toBe(false);
    const random = gateQuestion();
    expect(random.a).toBeGreaterThanOrEqual(6);
    expect(random.b).toBeLessThanOrEqual(9);
  });
});
