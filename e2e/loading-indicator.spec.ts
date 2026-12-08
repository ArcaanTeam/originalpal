import { expect, test } from "@playwright/test";

test("centers the named loading indicator while Products is loading", async ({
  page,
}) => {
  const password = process.env.PLAYWRIGHT_PREVIEW_ADMIN_PASSWORD;
  test.skip(!password, "Requires the seeded reviewer stack");
  expect(
    (
      await page.request.post("/api/auth/login", {
        data: { username: "admin", password },
      })
    ).ok(),
  ).toBe(true);

  let finish!: () => void;
  const waiting = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route(/\/api\/admin\/products\?/, async (route) => {
    await waiting;
    await route.continue();
  });
  try {
    await page.goto("/admin/products");
    const status = page.getByRole("status", {
      name: /در حال بارگذاری محصولات/,
    });
    await expect(status).toBeVisible();
    await expect(status).toHaveText("");
    const [region, dots] = await Promise.all([
      page.locator("[data-admin-content]").boundingBox(),
      status.locator("[data-loading-dots]").boundingBox(),
    ]);
    await expect(status.locator("[data-loading-dots] > span")).toHaveCount(3);
    expect(
      Math.abs(dots!.x + dots!.width / 2 - (region!.x + region!.width / 2)),
    ).toBeLessThan(1);
    expect(
      Math.abs(dots!.y + dots!.height / 2 - (region!.y + region!.height / 2)),
    ).toBeLessThan(1);
  } finally {
    finish();
  }
  await expect(page.getByRole("table", { name: "محصولات" })).toBeVisible();
});
