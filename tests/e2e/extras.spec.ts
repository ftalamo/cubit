import { expect, test } from "@playwright/test";
import { minigames } from "../../src/content/minigames";
import { setFast, solve } from "./helpers";

for (const game of minigames) {
  test(`minigame "${game.name}" is reachable from its world and can be completed`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto(`/mundo/${game.worldId}`);
    const button = page.getByTestId(`minigame-${game.id}`);
    await expect(button).toHaveAttribute("data-done", "false");
    await button.tap();
    await expect(page).toHaveURL(new RegExp(`/minijuego/${game.id}$`));
    await page.getByTestId("start").tap();
    for (const activity of game.activities) {
      await expect(page.getByTestId(`activity-${activity.id}`)).toBeVisible({ timeout: 10_000 });
      await solve(page, activity);
    }
    await expect(page.getByTestId("minigame-complete")).toBeVisible({ timeout: 10_000 });
    await page.getByTestId("back-to-map").tap();
    await expect(page.getByTestId(`minigame-${game.id}`)).toHaveAttribute("data-done", "true");
  });
}

test("creative mode: paint a world, place Cubi, program it and run", async ({ page }) => {
  await page.goto("/mundo/w1");
  await page.getByTestId("open-creative").tap();
  await expect(page).toHaveURL(/\/creativo$/);
  const grid = page.getByTestId("creative-grid");
  const box = (await grid.boundingBox())!;
  const cell = (x: number, y: number) => ({
    x: box.x + 4 + x * 60 + 30,
    y: box.y + 4 + y * 60 + 30,
  });

  // Cubi to (1,1); a stone wall at (3,1); an apple at (2,1).
  await page.getByTestId("paint-cubi").tap();
  await page.touchscreen.tap(cell(1, 1).x, cell(1, 1).y);
  await expect(page.getByTestId("creative-cubi")).toHaveAttribute("data-cubi", "1,1,E");
  await page.getByTestId("paint-S").tap();
  await page.touchscreen.tap(cell(3, 1).x, cell(3, 1).y);
  await page.getByTestId("paint-apple").tap();
  await page.touchscreen.tap(cell(2, 1).x, cell(2, 1).y);

  // Cubi can't be placed on stone.
  await page.getByTestId("paint-cubi").tap();
  await page.touchscreen.tap(cell(3, 1).x, cell(3, 1).y);
  await expect(page.getByTestId("creative-cubi")).toHaveAttribute("data-cubi", "1,1,E");

  await page.getByTestId("mode-program").tap();
  await setFast(page);
  for (const command of ["move", "collect"]) await page.getByTestId(`tool-${command}`).tap();
  await page.getByTestId("run").tap();
  await expect(page.getByTestId("world")).toHaveAttribute("data-cubi", "2,1,E", { timeout: 5_000 });
  await expect(page.getByTestId("item-2-1")).toHaveCount(0);

  // Autosaved: survives a reload.
  await page.reload();
  await expect(page.getByTestId("creative-cubi")).toHaveAttribute("data-cubi", "1,1,E");
});
