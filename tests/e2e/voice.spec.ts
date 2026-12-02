import { expect, test } from "@playwright/test";
import { encodeMp3 } from "../../scripts/audio-utils";
import { strings } from "../../src/content/strings.es-CL";
import { narrationKey } from "../../src/lib/audio/narrationKey";

const greeting = strings.home.greeting.speech ?? strings.home.greeting.text;

test("Cubi uses the recorded voice when a line was recorded", async ({ page }) => {
  const key = narrationKey(greeting);
  const tone = new Int16Array(4800);
  for (let i = 0; i < tone.length; i++) tone[i] = Math.round(6000 * Math.sin(i / 4));
  await page.route("**/audio/manifest.json", (route) =>
    route.fulfill({ contentType: "application/json", body: JSON.stringify([key]) }),
  );
  await page.route(`**/audio/${key}.mp3`, (route) =>
    route.fulfill({ contentType: "audio/mpeg", body: encodeMp3(tone) }),
  );
  await page.goto("/");
  const clip = page.waitForRequest(`**/audio/${key}.mp3`);
  await page.getByRole("button", { name: strings.home.cubiLabel }).tap({ force: true });
  expect((await clip).url()).toContain(`/audio/${key}.mp3`);
});

test("without recordings the game still narrates with the device voice", async ({ page }) => {
  await page.route("**/audio/manifest.json", (route) => route.fulfill({ status: 404 }));
  const audioRequests: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".mp3")) audioRequests.push(r.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: strings.home.cubiLabel }).tap({ force: true });
  await page.waitForTimeout(500);
  expect(audioRequests).toEqual([]);
});
