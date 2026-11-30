import { expect, test } from "@playwright/test";
import { stations } from "../../src/content/module0/stations";
import { solve } from "./helpers";

for (const station of stations) {
  test(`station ${station.id} (${station.name}) can be completed by touch`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto(`/isla/${station.id}`);
    await page.getByTestId("start").tap();
    for (const activity of station.activities) {
      await expect(page.getByTestId(`activity-${activity.id}`)).toBeVisible({ timeout: 10_000 });
      await solve(page, activity);
    }
    await expect(page.getByTestId("station-complete")).toBeVisible({ timeout: 10_000 });
    await page.getByTestId("back-to-island").tap();
    await expect(
      page.getByTestId(`station-${station.id}`).or(page.getByTestId("portal")),
    ).toBeVisible();
  });
}

test.describe("natural mistakes never trap the child", () => {
  test("La Receta: a wrong recipe is rejected at once and the magic button stops at the last spot", async ({
    page,
  }) => {
    await page.goto("/isla/s7");
    await page.getByTestId("start").tap();
    const station = stations.find((s) => s.id === "s7")!;
    for (const activity of station.activities.slice(0, 2)) await solve(page, activity);
    await expect(page.getByTestId("activity-s7-a3")).toBeVisible({ timeout: 10_000 });

    // Wrong recipe (includes the nap): rejected on save, back to building the recipe.
    for (const id of ["dig", "nap", "seed", "cover", "water-can"])
      await page.getByTestId(`step-${id}`).tap();
    await page.getByTestId("save-recipe").tap();
    await expect(page.getByTestId("step-nap")).toBeVisible({ timeout: 5_000 });
    await expect(page.getByTestId("magic-button")).toHaveCount(0);

    // Right recipe: the button works exactly once per spot.
    for (const id of ["dig", "seed", "cover", "water-can"])
      await page.getByTestId(`step-${id}`).tap();
    await page.getByTestId("save-recipe").tap();
    await page.getByTestId("magic-button").tap();
    await expect(page.getByTestId("confirm")).toHaveCount(0);
    await page.getByTestId("magic-button").tap();
    await expect(page.getByTestId("magic-button")).toBeDisabled();
    await page.getByTestId("confirm").tap();
    await expect(page.getByTestId("station-complete")).toBeVisible({ timeout: 10_000 });
  });

  test("Counter: +1 waits for Cubi, and early taps are never erased", async ({ page }) => {
    await page.goto("/isla/s8");
    await page.getByTestId("start").tap();
    const station = stations.find((s) => s.id === "s8")!;
    for (const activity of station.activities.slice(0, 2)) await solve(page, activity);
    await expect(page.getByTestId("activity-s8-a3")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId("plus-one")).toBeDisabled();
    await expect(page.getByTestId("plus-one")).toBeEnabled({ timeout: 5_000 });
    for (let i = 0; i < 3; i++) await page.getByTestId("plus-one").tap();
    await expect(page.getByTestId("confirm")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("count")).toHaveText("3");
    await page.getByTestId("confirm").tap();
    await expect(page.getByTestId("station-complete")).toBeVisible({ timeout: 10_000 });
  });

  test("El Cofre: a gem in the wrong box can be taken back out", async ({ page }) => {
    await page.goto("/isla/s8");
    await page.getByTestId("start").tap();
    await page.getByTestId("gem-g1").tap();
    await page.getByTestId("box-box-blue").tap();
    await page.getByTestId("stored-g1").tap();
    await expect(page.getByTestId("gem-g1")).toBeVisible();
    const first = stations.find((s) => s.id === "s8")!.activities[0]!;
    await solve(page, first);
    await expect(page.getByTestId("activity-s8-a2")).toBeVisible({ timeout: 10_000 });
  });
});
