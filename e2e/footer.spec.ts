import { expect, test } from "@playwright/test";

test("loads searchable footer settings and shows only enabled social links", async ({
  page,
}) => {
  test.setTimeout(75_000);
  await page.goto("/store");
  const social = page.getByRole("navigation", { name: "شبکه‌های اجتماعی" });
  await expect(
    social.getByRole("link", { name: "تلگرام", exact: true }),
  ).toBeVisible();
  await expect(
    social.getByRole("link", { name: "آپارات", exact: true }),
  ).toHaveCount(0);

  const password = process.env.PLAYWRIGHT_PREVIEW_ADMIN_PASSWORD;
  if (!password) return;
  expect(
    (
      await page.request.post("/api/auth/login", {
        data: { username: "admin", password },
      })
    ).ok(),
  ).toBe(true);
  await page.goto("/admin/footer");
  await expect(
    page.getByRole("heading", { name: "فوتر فروشگاه" }),
  ).toBeVisible();
  const platform = page.getByRole("combobox", {
    name: "شبکهٔ اجتماعی",
    exact: true,
  });
  await platform.fill("واتس");
  await page.getByRole("option", { name: "واتس‌اپ" }).click();
  await page.getByRole("button", { name: "افزودن شبکه" }).click();
  await expect(page.getByLabel("نشانی واتس‌اپ")).toBeVisible();
  await expect(
    page.getByRole("checkbox", { name: "نمایش واتس‌اپ در فروشگاه" }),
  ).not.toBeChecked();
});

test("publishes a footer edit and hides a disabled channel", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const password = process.env.PLAYWRIGHT_PREVIEW_ADMIN_PASSWORD;
  test.skip(
    !password || process.env.PLAYWRIGHT_RUN_STORE_MUTATIONS !== "1",
    "Requires disposable reviewer settings",
  );
  expect(
    (
      await page.request.post("/api/auth/login", {
        data: { username: "admin", password },
      })
    ).ok(),
  ).toBe(true);
  await page.goto("/admin/footer");
  const checkbox = page.getByRole("checkbox", {
    name: "نمایش تلگرام در فروشگاه",
  });
  await expect(checkbox).toBeChecked();
  const status = page.getByText("فوتر فروشگاه ذخیره شد.", { exact: true });
  const button = page.getByRole("button", { name: "ذخیره فوتر" });
  const shop = await page.context().newPage();
  const telegram = shop
    .getByRole("navigation", { name: "شبکه‌های اجتماعی" })
    .getByRole("link", { name: "تلگرام", exact: true });
  try {
    await checkbox.uncheck();
    await button.click();
    await expect(status).toBeVisible({ timeout: 20_000 });
    await shop.goto("/store");
    await expect(telegram).toHaveCount(0);
  } finally {
    await checkbox.check();
    const saved = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/admin/footer" &&
        response.request().method() === "POST",
    );
    await button.click();
    const response = await saved;
    expect(response.ok()).toBe(true);
    await response.finished();
    await shop.goto("/store");
    await expect(telegram).toBeVisible();
    await shop.close();
  }
});
