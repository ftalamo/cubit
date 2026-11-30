import { expect, test } from "@playwright/test";

test("home shows Cubi and a big Play button that celebrates and opens the island", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (!["localhost", "127.0.0.1"].includes(url.hostname) && url.protocol.startsWith("http")) {
      external.push(req.url());
    }
  });

  const response = await page.goto("/");
  const csp = response?.headers()["content-security-policy"] ?? "";
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("frame-ancestors 'none'");

  await expect(page.getByRole("heading", { name: "CuboCódigo" })).toBeVisible();
  const cubi = page.getByRole("img", { name: "Cubi, el robot cubo" });
  await expect(cubi).toHaveAttribute("data-expression", "happy");

  const play = page.getByRole("button", { name: "Jugar" });
  const box = await play.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(64);
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(64);

  await play.tap();
  await expect(cubi).toHaveAttribute("data-expression", "celebrating");
  await expect(page).toHaveURL(/\/isla$/);

  expect(external).toEqual([]);
});
