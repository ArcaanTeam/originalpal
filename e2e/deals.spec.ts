import { expect, test } from "@playwright/test";

test("shows active seeded discounts and omits the expired headphone offer", async ({
  page,
}) => {
  await page.goto("/store/deals");
  await expect(
    page.getByRole("heading", { name: "پیشنهادهای ویژه", level: 1 }),
  ).toBeVisible();
  const offer = page.locator("li").filter({
    has: page.getByRole("heading", { name: /Soundcore Q20i/ }),
  });
  await expect(
    offer.getByRole("link", { name: /Soundcore Q20i/ }),
  ).toBeVisible();
  await expect(offer.locator("del")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Buds 5/ })).toHaveCount(0);
});
