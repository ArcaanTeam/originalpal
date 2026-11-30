import { expect, test } from "@playwright/test";

test("mobile home offers seeded category shortcuts before the promotion", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile home category strip");
  await page.goto("/store");
  const navigation = page.getByRole("navigation", { name: "دسته‌بندی‌ها" });
  const headphones = navigation.getByRole("link", { name: "هدفون و هندزفری" });
  await expect(headphones).toBeVisible();
  expect(
    await navigation.evaluate((nav) =>
      Boolean(
        nav.compareDocumentPosition(document.querySelector("main h1")!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ),
  ).toBe(true);
  await headphones.click();
  await expect(page).toHaveURL(/\/store\/category\/headphones$/);
  await expect(
    page.getByRole("heading", { name: "هدفون و هندزفری", level: 1 }),
  ).toBeVisible();
});

test("desktop home leads with the active campaign and groups seeded categories", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop home layout");
  await page.goto("/store");
  const campaign = page.getByRole("heading", {
    name: "صدای دلخواه برای هر مسیر",
    level: 1,
  });
  await expect(campaign).toBeVisible();
  await page.getByRole("button", { name: "پیشنهاد بعدی" }).click();
  await expect(
    page.getByRole("heading", { name: "شارژ سریع در خانه و سفر", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "دیدن شارژرها و کابل‌ها" }),
  ).toHaveAttribute("href", "/store/category/charging");

  const categories = page.getByRole("region", { name: "دسته‌بندی‌ها" });
  await expect(
    categories.getByRole("heading", { name: "کالای دیجیتال" }),
  ).toBeVisible();
  await expect(
    categories.getByRole("link", { name: "هدفون و هندزفری" }),
  ).toHaveAttribute("href", "/store/category/headphones");
  await expect(
    categories.getByRole("link", { name: "بطری و ماگ سفری" }),
  ).toHaveAttribute("href", "/store/category/travel-drinkware");
  await page.getByRole("link", { name: "ورود به حساب", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "ورود یا ثبت‌نام" }),
  ).toBeVisible();
});
