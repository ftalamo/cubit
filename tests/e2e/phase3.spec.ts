import { expect, test, type Page } from "@playwright/test";
import {
  addProfile,
  defaultSave,
  recordResult,
  serializeBackup,
  type SaveData,
} from "../../src/lib/save/saveData";
import { seedSave } from "./helpers";

const NOW = "2026-11-30T10:00:00.000Z";

/** Next.js keeps the previous route mounted but hidden: only look at what's on screen. */
const vis = (page: Page, testId: string) => page.getByTestId(testId).filter({ visible: true });

function afterModule0(): SaveData {
  return recordResult(defaultSave(), "m0-final", 3, 0, NOW);
}

/** Holds the discreet lock, answers the multiplication and enters. */
async function passGate(page: Page, hold = 2300) {
  const lock = vis(page, "parent-lock");
  await lock.dispatchEvent("pointerdown");
  await page.waitForTimeout(hold);
  await lock.dispatchEvent("pointerup");
  const label = await page.locator('label[for="gate-answer"]').textContent();
  const [, a, b] = /(\d+) × (\d+)/.exec(label ?? "") ?? [];
  await vis(page, "gate-answer").fill(String(Number(a) * Number(b)));
  await vis(page, "gate-enter").click();
}

test("after the island, Jugar opens the world map with sequential unlock", async ({ page }) => {
  await seedSave(page, afterModule0());
  await page.goto("/");
  await page.getByRole("button", { name: "Jugar" }).tap();
  await expect(page).toHaveURL(/\/mapa$/);
  await expect(vis(page, "map-w1")).toHaveAttribute("data-locked", "false");
  await expect(vis(page, "map-w2")).toHaveAttribute("data-locked", "true");
  await expect(vis(page, "map-w3")).toHaveAttribute("data-locked", "true");
  await expect(vis(page, "map-soon-4")).toBeVisible();

  await vis(page, "map-w2").tap();
  await page.waitForTimeout(700);
  await expect(page).toHaveURL(/\/mapa$/);

  await vis(page, "map-w1").tap();
  await expect(page).toHaveURL(/\/mundo\/w1$/);
  await expect(vis(page, "next-world")).toHaveAttribute("data-locked", "true");
  await vis(page, "nav-back").tap();
  await expect(page).toHaveURL(/\/mapa$/);
  await vis(page, "map-island").tap();
  await expect(page).toHaveURL(/\/isla$/);
});

test("progress from before profiles is migrated into Jugador 1", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("legacy")) return;
    sessionStorage.setItem("legacy", "1");
    localStorage.setItem(
      "cubocodigo:levels",
      JSON.stringify({
        state: { best: { "w1-l1": { stars: 3, bestBlocks: 1, completedAt: "2026-01-01" } } },
        version: 1,
      }),
    );
    localStorage.setItem(
      "cubocodigo:module0",
      JSON.stringify({ state: { completed: ["s1", "final"], animatedStages: [1] }, version: 1 }),
    );
  });
  await page.goto("/mundo/w1");
  await expect(vis(page, "level-w1-l1")).toHaveAttribute("data-stars", "3");
  await page.reload();
  await expect(vis(page, "level-w1-l1")).toHaveAttribute("data-stars", "3");
  const keys = await page.evaluate(() => Object.keys(localStorage).sort());
  expect(keys).toEqual(["cubocodigo:save"]);
});

test("parent gate: a short press does nothing; hold + correct answer opens the area", async ({
  page,
}) => {
  await page.goto("/");
  const lock = vis(page, "parent-lock");
  await lock.dispatchEvent("pointerdown");
  await page.waitForTimeout(600);
  await lock.dispatchEvent("pointerup");
  await page.waitForTimeout(2000);
  await expect(vis(page, "gate-answer")).toHaveCount(0);

  await lock.dispatchEvent("pointerdown");
  await page.waitForTimeout(2300);
  await lock.dispatchEvent("pointerup");
  await vis(page, "gate-answer").fill("1");
  await vis(page, "gate-enter").click();
  await expect(page.locator("#gate-wrong")).toContainText("incorrecta");
  await page.getByRole("button", { name: "Cancelar" }).click();

  await passGate(page);
  await expect(page).toHaveURL(/\/padres$/);
  await expect(vis(page, "parents-area")).toBeVisible();

  // Typing the address directly (or reloading) asks again.
  await page.goto("/padres/ajustes");
  await expect(vis(page, "parents-area")).toHaveCount(0);
  await expect(vis(page, "parent-lock")).toBeVisible();
});

test("parents area: progress, a second child, skip Module 0", async ({ page }) => {
  let save = afterModule0();
  save = recordResult(save, "w1-l1", 3, 1, NOW);
  save = recordResult(save, "w1-l2", 2, 4, NOW);
  await seedSave(page, save);
  await page.goto("/");
  await passGate(page);
  await expect(vis(page, "p-w1-l1")).toContainText("★★★");
  await expect(vis(page, "p-w1-l2")).toContainText("4");
  await expect(vis(page, "p-station-final")).toHaveAttribute("data-done", "true");
  await expect(vis(page, "p-station-s1")).toHaveAttribute("data-done", "false");

  await vis(page, "parents-tab-settings").click();
  await vis(page, "new-profile-name").fill("Sofía");
  await vis(page, "add-profile").click();
  await expect(vis(page, "settings-profile-1")).toBeVisible();
  await vis(page, "skip-m0-1").check();

  await vis(page, "parents-tab-guide").click();
  await expect(page.getByRole("heading", { name: "Qué hacer en cada mundo" })).toBeVisible();

  await vis(page, "parents-exit").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(vis(page, "profile-picker")).toBeVisible();
  await expect(vis(page, "profile-p2")).toHaveAttribute("aria-pressed", "true");

  // Sofía skipped Module 0: her map opens La Pradera, with no stars yet.
  await page.getByRole("button", { name: "Jugar" }).tap();
  await expect(page).toHaveURL(/\/mapa$/);
  await expect(vis(page, "map-w1")).toHaveAttribute("data-locked", "false");
  await vis(page, "map-w1").tap();
  await expect(vis(page, "level-w1-l1")).toHaveAttribute("data-stars", "0");

  // Switching back to the first child shows their stars.
  await page.goto("/");
  await vis(page, "profile-p1").tap();
  await page.goto("/mundo/w1");
  await expect(vis(page, "level-w1-l1")).toHaveAttribute("data-stars", "3");
});

test("session limit: Cubi needs to recharge until an adult reopens the game", async ({ page }) => {
  const save = afterModule0();
  save.settings.sessionMinutes = 10;
  await seedSave(page, save);
  // Simulate 9:58 already played a moment ago.
  await page.addInitScript(() => {
    const key = "cubocodigo:save";
    const raw = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (raw.state && !raw.state.session.lastTickAt) {
      raw.state.session = { usedMs: 598_000, lastTickAt: Date.now() - 5_000, locked: false };
      localStorage.setItem(key, JSON.stringify(raw));
    }
  });
  await page.goto("/mapa");
  await expect(vis(page, "session-locked")).toBeVisible();
  await page.reload();
  await expect(vis(page, "session-locked")).toBeVisible();
  await passGate(page);
  await expect(vis(page, "session-locked")).toHaveCount(0);
});

test("backup: export then import replaces the saved progress", async ({ page }) => {
  let source = recordResult(afterModule0(), "w2-l1", 3, 2, NOW);
  source = addProfile(source, "Tomás", "verde");
  await page.goto("/");
  await passGate(page);
  await vis(page, "parents-tab-settings").click();

  const download = page.waitForEvent("download");
  await vis(page, "export").click();
  expect((await download).suggestedFilename()).toMatch(/^cubocodigo-respaldo-.*\.json$/);

  await vis(page, "import").setInputFiles({
    name: "malo.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"hola":1}'),
  });
  await expect(vis(page, "import-message")).toContainText("no es un respaldo");

  await vis(page, "import").setInputFiles({
    name: "respaldo.json",
    mimeType: "application/json",
    buffer: Buffer.from(serializeBackup(source)),
  });
  await vis(page, "confirm-import").click();
  await expect(vis(page, "settings-profile-1")).toBeVisible();
  await vis(page, "parents-tab-progress").click();
  await page.getByRole("tab", { name: "Jugador 1" }).click();
  await expect(vis(page, "p-w2-l1")).toContainText("★★★");
});

test("works offline after the first visit (service worker)", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const keys = await caches.keys();
          const cache = keys[0] ? await caches.open(keys[0]) : undefined;
          return !!(cache && (await cache.match("/nivel/w1-l3")) && (await cache.match("/padres")));
        }),
      { timeout: 60_000 },
    )
    .toBe(true);

  await context.setOffline(true);
  await page.goto("/nivel/w1-l3");
  await expect(vis(page, "tool-move")).toBeVisible();
  await vis(page, "tool-move").tap();
  await expect(vis(page, "chip-0")).toHaveAttribute("data-command", "move");
  await page.goto("/mapa");
  await expect(vis(page, "map-island")).toBeVisible();
  await context.setOffline(false);
});

test("portrait tablet asks to turn it", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 768, height: 1024 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(vis(page, "rotate-notice")).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(vis(page, "rotate-notice")).toBeHidden();
  await context.close();
});
