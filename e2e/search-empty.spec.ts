import { expect, test } from "@playwright/test";

test("empty search offers seeded alternatives and lets the shopper clear filters", async ({
  page,
}) => {
  await page.goto("/store/search?q=Soundcore&max=1");
  const empty = page.getByRole("region", { name: "نتیجه‌ای پیدا نشد" });
  await expect(empty).toBeVisible();
  await expect(
    empty.getByRole("link", { name: "همه دسته‌بندی‌ها" }),
  ).toHaveAttribute("href", "/store/categories");
  const popular = page.getByRole("region", { name: "پرفروش‌ها" });
  await expect(
    popular.getByRole("link", { name: /یوگرین/ }).first(),
  ).toBeVisible();
  await empty.getByRole("link", { name: "پاک کردن فیلترها" }).click();
  await expect(page).toHaveURL(/\/store\/search\?q=Soundcore$/);
  await expect(
    page.getByRole("heading", { name: /Soundcore Q20i/ }),
  ).toBeVisible();
  await expect(empty).toHaveCount(0);
});

test("an unmatched search still links back to browsing", async ({ page }) => {
  await page.goto("/store/search?q=unfindable-demo-search");
  const empty = page.getByRole("region", { name: "نتیجه‌ای پیدا نشد" });
  await expect(empty).toBeVisible();
  await expect(
    empty.getByRole("link", { name: "پاک کردن فیلترها" }),
  ).toHaveCount(0);
  await empty.getByRole("link", { name: "بازگشت به فروشگاه" }).click();
  await expect(page).toHaveURL(/\/store$/);
});
