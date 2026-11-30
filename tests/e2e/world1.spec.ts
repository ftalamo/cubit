import { expect, test, type Page } from "@playwright/test";
import { pradera } from "../../src/content/worlds/w1-pradera";
import { programToCommands } from "../../src/lib/game/chips";

async function setFast(page: Page) {
  const speed = page.getByTestId("speed");
  while ((await speed.getAttribute("data-speed")) !== "fast") await speed.tap();
}

test("smoke: world map → level 1-1 → drag 'avanzar' → run → celebration", async ({ page }) => {
  await page.goto("/mundo/w1");
  await page.getByTestId("level-w1-l1").tap();
  await expect(page).toHaveURL(/\/nivel\/w1-l1$/);
  await expect(page.getByTestId("tutorial-hand")).toBeVisible();

  // Real drag & drop from the toolbox into the program.
  await page.getByTestId("tool-move").dragTo(page.getByTestId("program"), { steps: 12 });
  await expect(page.getByTestId("chip-0")).toHaveAttribute("data-command", "move");

  await page.getByTestId("run").tap();
  await expect(page.getByTestId("celebration")).toBeVisible({ timeout: 8_000 });
  await expect(page.getByTestId("celebration")).toHaveAttribute("data-stars", "3");

  await page.getByTestId("next-level").tap();
  await expect(page).toHaveURL(/\/nivel\/w1-l2$/);
});

test("drag a chip to the trash to delete it, and reorder by dragging", async ({ page }) => {
  await page.goto("/nivel/w1-l5");
  await page.getByTestId("tool-move").tap();
  await page.getByTestId("tool-turnRight").tap();
  await expect(page.getByTestId("chip-1")).toHaveAttribute("data-command", "turnRight");

  await page.getByTestId("chip-1").dragTo(page.getByTestId("chip-0"), { steps: 12 });
  await expect(page.getByTestId("chip-0")).toHaveAttribute("data-command", "turnRight");

  await page.getByTestId("chip-0").dragTo(page.getByTestId("trash"), { steps: 12 });
  await expect(page.getByTestId("chip-1")).toHaveCount(0);
  await expect(page.getByTestId("chip-0")).toHaveAttribute("data-command", "move");
});

test("a wrong program never breaks: Cubi bumps and the child can try again", async ({ page }) => {
  await page.goto("/nivel/w1-l3");
  await setFast(page);
  await page.getByTestId("tool-move").tap();
  await page.getByTestId("tool-move").tap(); // tree ahead → bump
  await page.getByTestId("run").tap();
  await expect(page.getByTestId("run")).toBeEnabled({ timeout: 5_000 });
  await expect(page.getByTestId("celebration")).toHaveCount(0);
  await expect(page.getByTestId("world")).toHaveAttribute("data-cubi", "2,1,E");
});

test("hints: the third hint places the first chip when the program is empty", async ({ page }) => {
  await page.goto("/nivel/w1-l4");
  for (let i = 0; i < 3; i++) await page.getByTestId("hint").tap();
  await expect(page.getByTestId("chip-0")).toHaveAttribute("data-command", "turnLeft");
});

test("step by step highlights the running chip", async ({ page }) => {
  await page.goto("/nivel/w1-l2");
  for (let i = 0; i < 3; i++) await page.getByTestId("tool-move").tap();
  await page.getByTestId("step").tap();
  await expect(page.getByTestId("chip-0")).toHaveAttribute("data-active", "true");
  await expect(page.getByTestId("world")).toHaveAttribute("data-cubi", "1,2,E");
  await page.getByTestId("step").tap();
  await expect(page.getByTestId("chip-1")).toHaveAttribute("data-active", "true");
});

for (const level of pradera) {
  test(`level ${level.id} can be solved with touch only`, async ({ page }) => {
    await page.goto(`/nivel/${level.id}`);
    await setFast(page);
    if (level.starterProgram) {
      await expect(page.getByTestId("chip-0")).toBeVisible();
      await page.getByTestId("clear").tap();
    }
    for (const command of programToCommands(level.solution)) {
      await page.getByTestId(`tool-${command}`).tap();
    }
    await page.getByTestId("run").tap();
    await expect(page.getByTestId("celebration")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("celebration")).toHaveAttribute("data-stars", "3");
  });
}

test("stars are remembered on the world map", async ({ page }) => {
  await page.goto("/nivel/w1-l1");
  await page.getByTestId("tool-move").tap();
  await page.getByTestId("run").tap();
  await expect(page.getByTestId("celebration")).toBeVisible({ timeout: 8_000 });
  await page.getByTestId("to-map").tap();
  await expect(page.getByTestId("level-w1-l1")).toHaveAttribute("data-stars", "3");
});
