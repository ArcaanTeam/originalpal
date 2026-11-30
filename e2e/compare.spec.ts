import { expect, test } from "@playwright/test";

test("compares seeded products and removes an item from the comparison", async ({
  page,
}, testInfo) => {
  for (const [slug, model] of [
    ["soundcore-q20i", "Soundcore Q20i"],
    ["sony-wh-ch520", "WH-CH520"],
  ]) {
    await page.goto(`/store/product/${slug}`);
    const toggle = page.getByRole("button", {
      name: new RegExp("^مقایسه .*" + model),
    });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
  }

  await page.getByRole("link", { name: /^مقایسه محصولات/ }).click();
  await expect(page).toHaveURL(/\/store\/compare\?/);
  const comparison = page.getByRole("region", { name: "مقایسه محصولات" });
  await expect(comparison).toBeVisible();
  await expect(comparison).toHaveAttribute("tabindex", "0");
  const table = comparison.getByRole("table");
  await expect(
    table.getByRole("columnheader", { name: /Soundcore Q20i/ }),
  ).toBeVisible();
  await expect(
    table.getByRole("columnheader", { name: /WH-CH520/ }),
  ).toBeVisible();
  const fit = table.getByRole("row").filter({ hasText: "نوع قرارگیری" });
  await expect(fit.getByRole("cell")).toHaveText(["دورگوشی", "روگوشی"]);

  if (testInfo.project.name === "mobile") {
    await comparison.focus();
    await expect(comparison).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect
      .poll(() => comparison.evaluate((region) => region.scrollLeft))
      .toBeLessThan(0);
  }

  await table.getByRole("button", { name: /حذف .*Soundcore Q20i/ }).click();
  await expect(
    table.getByRole("columnheader", { name: /Soundcore Q20i/ }),
  ).toHaveCount(0);
  await expect(fit.getByRole("cell")).toHaveText(["روگوشی"]);
  expect(new URL(page.url()).searchParams.getAll("product")).toEqual([
    "sony-wh-ch520",
  ]);

  await page.goto("/store/product/sony-wh-ch520");
  await expect(
    page.getByRole("button", { name: /^مقایسه .*WH-CH520/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/store/product/soundcore-q20i");
  await expect(
    page.getByRole("link", { name: /^مقایسه محصولات/ }),
  ).toHaveAttribute("href", "/store/compare?product=sony-wh-ch520");
  await expect(
    page.getByRole("button", { name: /^مقایسه .*Soundcore Q20i/ }),
  ).toHaveAttribute("aria-pressed", "false");
});
