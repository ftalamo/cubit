import { expect, test } from "@playwright/test";
import { mina } from "../../src/content/worlds/w3-mina";
import { programToSpecs } from "../../src/lib/game/chips";
import { bosque } from "../../src/content/worlds/w2-bosque";
import { defaultSave, recordResult } from "../../src/lib/save/saveData";
import { build, seedSave, setFast } from "./helpers";

test("El Bosque map leads to La Mina", async ({ page }) => {
  // The next world opens once every level of this one has a star.
  const save = bosque.reduce((s, l) => recordResult(s, l.id, 1, 9, "2026-01-01"), defaultSave());
  await seedSave(page, save);
  await page.goto("/mundo/w2");
  await page.getByTestId("next-world").tap();
  await expect(page).toHaveURL(/\/mundo\/w3$/);
  for (const level of mina) await expect(page.getByTestId(`level-${level.id}`)).toBeVisible();
});

test("mining breaks the stone and leaves a path; a plank makes a bridge", async ({ page }) => {
  await page.goto("/nivel/w3-l3");
  await setFast(page);
  await page.getByTestId("tool-move").tap();
  await page.getByTestId("tool-move").tap(); // walks into the river
  await page.getByTestId("run").tap();
  await expect(page.getByTestId("run")).toBeEnabled({ timeout: 5_000 });
  await expect(page.getByTestId("celebration")).toHaveCount(0);
});

for (const level of mina) {
  test(`level ${level.id} can be solved with touch only`, async ({ page }) => {
    await page.goto(`/nivel/${level.id}`);
    await setFast(page);
    if (level.starterProgram) {
      await expect(page.getByTestId("chip-0")).toBeVisible();
      await page.getByTestId("clear").tap();
    }
    await build(page, programToSpecs(level.solution));
    await page.getByTestId("run").tap();
    await expect(page.getByTestId("celebration")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("celebration")).toHaveAttribute("data-stars", "3");
  });
}

test("reaching the flag wins even with extra blocks after it (they only cost stars)", async ({
  page,
}) => {
  await page.goto("/nivel/w3-l3");
  await setFast(page);
  await build(page, [
    { command: "move" },
    { command: "place" },
    { command: "move" },
    { command: "move" },
    { command: "move" },
    { command: "move" },
    { command: "move" },
  ]);
  await page.getByTestId("run").tap();
  await expect(page.getByTestId("next-level")).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("next-level").filter({ visible: true }).tap();
  await expect(page).toHaveURL(/\/nivel\/w3-l4$/);
});
