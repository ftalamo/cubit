import { expect, test } from "@playwright/test";
import { findStation } from "../../src/content/module0/stations";

test("home → island → station 0.2 → order cards → the island grows trees", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Jugar" }).tap();
  await expect(page).toHaveURL(/\/isla$/);

  const island = page.getByTestId("island");
  await expect(page.getByTestId("station-s1")).toBeVisible();
  await expect(island).toHaveAttribute("data-stages", "");

  await page.getByTestId("station-s2").tap();
  await expect(page).toHaveURL(/\/isla\/s2$/);
  await page.getByTestId("start").tap();

  const station = findStation("s2")!;
  for (const activity of station.activities) {
    if (activity.type !== "order-cards") throw new Error("station 0.2 should only order cards");
    await expect(page.getByTestId(`activity-${activity.id}`)).toBeVisible();
    for (const id of activity.answer) await page.getByTestId(`card-${id}`).tap();
    await page.getByTestId("confirm").tap();
  }

  await expect(page.getByTestId("station-complete")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("Primero esto, después esto otro.")).toBeVisible();
  await page.getByTestId("back-to-island").tap();

  await expect(page).toHaveURL(/\/isla$/);
  await expect(island).toHaveAttribute("data-stages", "2");
  await expect(page.getByTestId("station-s2")).toHaveAttribute("data-done", "true");

  // The book shows the new page.
  await page.getByTestId("open-book").tap();
  await expect(page.getByTestId("page-s2")).toHaveAttribute("data-unlocked", "true");
  await expect(page.getByTestId("page-s1")).toHaveAttribute("data-unlocked", "false");
});

test("a wrong order never blocks: after 2 misses the answer is highlighted", async ({ page }) => {
  await page.goto("/isla/s2");
  await page.getByTestId("start").tap();
  const activity = findStation("s2")!.activities[0]!;
  if (activity.type !== "order-cards") throw new Error("unexpected type");
  const wrong = [...activity.answer].reverse();

  for (let attempt = 0; attempt < 2; attempt++) {
    for (const id of wrong) await page.getByTestId(`card-${id}`).tap();
    await page.getByTestId("confirm").tap();
    await expect(page.getByTestId("slot-0")).not.toHaveAttribute("data-state", "done", {
      timeout: 5_000,
    });
  }

  // Hint mode: the first correct card glows.
  await expect(page.getByTestId(`card-${activity.answer[0]}`)).toHaveAttribute(
    "data-state",
    "hint",
  );
});

test("progress survives a reload (kept on the device)", async ({ page }) => {
  await page.goto("/isla");
  await page.evaluate(() =>
    localStorage.setItem(
      "cubocodigo:module0",
      JSON.stringify({ state: { completed: ["s1", "s3"], animatedStages: [1, 3] }, version: 1 }),
    ),
  );
  await page.reload();
  await expect(page.getByTestId("island")).toHaveAttribute("data-stages", "1,3");
  await expect(page.getByTestId("station-s1")).toHaveAttribute("data-done", "true");
});
