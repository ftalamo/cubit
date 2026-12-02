import { expect, type Page } from "@playwright/test";
import type { Activity } from "../../src/core/activities/types";
import type { ChipSpec } from "../../src/lib/game/chips";

/** Next.js keeps the previous route mounted but hidden: only look at what's on screen. */
export const vis = (page: Page, testId: string) =>
  page.getByTestId(testId).filter({ visible: true });

export async function setFast(page: Page) {
  const speed = vis(page, "speed");
  while ((await speed.getAttribute("data-speed")) !== "fast") await speed.tap();
}

/** Builds a (possibly nested) icon program by tapping, like a child would. */
export async function build(page: Page, specs: ChipSpec[], prefix = "") {
  for (const [i, spec] of specs.entries()) {
    const path = `${prefix}${i}`;
    await vis(page, `tool-${spec.command}`).tap();
    if (spec.command !== "repeat") continue;
    const times = vis(page, `times-${path}`);
    while ((await times.getAttribute("data-times")) !== String(spec.times)) await times.tap();
    await build(page, spec.body ?? [], `${path}-`);
    await vis(page, `close-${path}`).tap();
  }
}

/** Solves one activity through the UI, the way a child would (taps only). */
export async function solve(page: Page, a: Activity) {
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

/**
 * Puts save data in localStorage before the first page load (only once per test, so reloads
 * keep whatever the game saved afterwards).
 */
export async function seedSave(page: Page, state: unknown) {
  await page.addInitScript(
    ([key, value]) => {
      if (sessionStorage.getItem("e2e-seeded")) return;
      sessionStorage.setItem("e2e-seeded", "1");
      localStorage.setItem(key, value);
    },
    ["cubocodigo:save", JSON.stringify({ state, version: 1 })] as const,
  );
}
