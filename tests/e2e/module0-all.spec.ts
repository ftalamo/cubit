import { expect, test, type Page } from "@playwright/test";
import type { Activity } from "../../src/core/activities/types";
import { stations } from "../../src/content/module0/stations";

/** Solves one activity through the UI, the way a child would (taps only). */
async function solve(page: Page, a: Activity) {
  const tap = (id: string) => page.getByTestId(id).tap();
  const confirm = () => tap("confirm");
  switch (a.type) {
    case "tap-command":
      for (const id of a.answer) await tap(`cmd-${id}`);
      return;
    case "choose-one":
      await tap(`option-${a.answer}`);
      return confirm();
    case "order-cards":
    case "build-parts":
      for (const id of a.answer) await tap(`card-${id}`);
      return confirm();
    case "pattern-complete":
      for (const pic of a.answer) await tap(`option-${pic}`);
      return confirm();
    case "pattern-sound":
      for (const s of a.answer) await tap(`sound-${s}`);
      return;
    case "count-repeat":
      await tap(`number-${a.answer}`);
      return confirm();
    case "sort-by-rule":
      for (const [item, group] of Object.entries(a.answer)) {
        await tap(`item-${item}`);
        await tap(`group-${group}`);
      }
      return confirm();
    case "if-else-choice":
      for (const option of a.answer) {
        await tap(`option-${option}`);
        await confirm();
      }
      return;
    case "cause-effect":
      for (const lever of a.payload.levers) await tap(`lever-${lever.id}`);
      await tap(`lever-${a.answer}`);
      return confirm();
    case "match-pairs":
      for (const [w, t] of Object.entries(a.answer)) {
        await tap(`when-${w}`);
        await tap(`then-${t}`);
      }
      return confirm();
    case "find-the-bug":
      await tap(`step-${a.answer}`);
      return confirm();
    case "fix-sequence":
      await tap(`step-${a.answer.stepId}`);
      await tap(`option-${a.answer.optionId}`);
      return confirm();
    case "name-a-recipe":
      for (const id of a.answer.steps) await tap(`step-${id}`);
      await tap("save-recipe");
      for (let i = 0; i < a.answer.uses; i++) await tap("magic-button");
      return confirm();
    case "label-boxes":
      for (const [gem, box] of Object.entries(a.answer.placement)) {
        await tap(`gem-${gem}`);
        await tap(`box-${box}`);
      }
      await tap(`number-${a.answer.count}`);
      return confirm();
    case "counter": {
      // Tap +1 each time the counted thing appears, like the child would.
      const shown = page.getByTestId("counter-event");
      for (const [i, event] of a.payload.events.entries()) {
        await expect(shown).toHaveAttribute("data-index", String(i), { timeout: 8_000 });
        if (event === a.payload.counted) await tap("plus-one");
      }
      await expect(page.getByTestId("confirm")).toBeVisible({ timeout: 10_000 });
      return confirm();
    }
  }
}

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
