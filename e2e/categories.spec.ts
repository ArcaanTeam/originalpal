import { expect, test } from "@playwright/test";

test("finds travel products through the seeded category directory", async ({
  page,
}, testInfo) => {
  await page.goto("/store/categories");
  await expect(
    page.getByRole("heading", { name: "دسته‌بندی‌ها", level: 1 }),
  ).toBeVisible();

  if (testInfo.project.name === "mobile") {
    const group = page.locator("details").filter({
      has: page.locator("summary").filter({ hasText: "سفر و فضای باز" }),
    });
    await group.locator("summary").click();
    await expect(group).toHaveAttribute("open", "");
    await expect(page.locator("details[open]")).toHaveCount(1);
  } else {
    const index = page.getByRole("navigation", {
      name: "دسترسی سریع به دسته‌بندی‌ها",
    });
    await index.getByRole("link", { name: "سفر و فضای باز" }).click();
    await expect(page).toHaveURL(/#category-/);
  }

  await page.getByRole("link", { name: "بطری و ماگ سفری" }).click();
  await expect(page).toHaveURL(/\/store\/category\/travel-drinkware$/);
  await expect(
    page.getByRole("heading", { name: "بطری و ماگ سفری", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /فلاسک استیل/ }).first(),
  ).toBeVisible();
});
