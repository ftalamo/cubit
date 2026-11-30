import { expect, test, type Page } from "@playwright/test";
import { bosque } from "../../src/content/worlds/w2-bosque";
import { programToSpecs, type ChipSpec } from "../../src/lib/game/chips";

async function setFast(page: Page) {
  const speed = page.getByTestId("speed");
  while ((await speed.getAttribute("data-speed")) !== "fast") await speed.tap();
}

/** Builds a (possibly nested) program by tapping, like a child would. */
async function build(page: Page, specs: ChipSpec[], prefix = "") {
  for (const [i, spec] of specs.entries()) {
    const path = `${prefix}${i}`;
    await page.getByTestId(`tool-${spec.command}`).tap();
    if (spec.command !== "repeat") continue;
    const times = page.getByTestId(`times-${path}`);
    while ((await times.getAttribute("data-times")) !== String(spec.times)) await times.tap();
    await build(page, spec.body ?? [], `${path}-`);
    await page.getByTestId(`close-${path}`).tap();
  }
}

test("World 1 map leads to El Bosque, whose map lists 10 levels", async ({ page }) => {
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
