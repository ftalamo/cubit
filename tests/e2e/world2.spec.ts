import { expect, test } from "@playwright/test";
import { bosque } from "../../src/content/worlds/w2-bosque";
import { programToSpecs } from "../../src/lib/game/chips";
import { pradera } from "../../src/content/worlds/w1-pradera";
import { defaultSave, recordResult } from "../../src/lib/save/saveData";
import { build, seedSave, setFast } from "./helpers";

test("World 1 map leads to El Bosque, whose map lists 10 levels", async ({ page }) => {
  // The next world opens once every level of this one has a star.
  const save = pradera.reduce((s, l) => recordResult(s, l.id, 1, 9, "2026-01-01"), defaultSave());
  await seedSave(page, save);
  await page.goto("/mundo/w1");
  await page.getByTestId("next-world").tap();
  await expect(page).toHaveURL(/\/mundo\/w2$/);
  for (const level of bosque) await expect(page.getByTestId(`level-${level.id}`)).toBeVisible();
});

test("repeat: tapping adds inside the highlighted block, ✓ goes back out", async ({ page }) => {
  await page.goto("/nivel/w2-l2");
  await page.getByTestId("tool-repeat").tap();
  await page.getByTestId("tool-move").tap();
  await expect(page.getByTestId("chip-0-0")).toHaveAttribute("data-command", "move");
  await page.getByTestId("close-0").tap();
  await page.getByTestId("tool-collect").tap();
  await expect(page.getByTestId("chip-1")).toHaveAttribute("data-command", "collect");
  // The number cycles 3 → 4 → 5 → 2.
  const times = page.getByTestId("times-0");
  await expect(times).toHaveAttribute("data-times", "3");
  for (const expected of ["4", "5", "2"]) {
    await times.tap();
    await expect(times).toHaveAttribute("data-times", expected);
  }
});

test("repeat: a chip can be dragged into the block, and out to the trash", async ({ page }) => {
  await page.goto("/nivel/w2-l1");
  // First level of the world: the tutorial hand points at the new "repeat" chip.
  await expect(page.getByTestId("tutorial-hand")).toBeVisible();
  await page.getByTestId("tool-repeat").tap();
  await page.getByTestId("close-0").tap();
  await page.getByTestId("tool-move").dragTo(page.getByTestId("body-0"), { steps: 12 });
  await expect(page.getByTestId("chip-0-0")).toHaveAttribute("data-command", "move");
  await page.getByTestId("chip-0-0").dragTo(page.getByTestId("trash"), { steps: 12 });
  await expect(page.getByTestId("chip-0-0")).toHaveCount(0);
});

test("while running, the repeat shows which turn it is", async ({ page }) => {
  await page.goto("/nivel/w2-l1");
  await build(page, [{ command: "repeat", times: 5, body: [{ command: "move" }] }]);
  await page.getByTestId("step").tap();
  await expect(page.getByTestId("times-0")).toContainText("1/5");
});

for (const level of bosque) {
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
