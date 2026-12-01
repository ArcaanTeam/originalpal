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

test("keeps the active deal category when changing the sort order", async ({
  page,
}, testInfo) => {
  await page.goto("/store/deals");
  const category = page
    .getByRole("navigation", { name: "دسته‌بندی‌ها" })
    .getByRole("link", { name: "سفر و فضای باز" });
  await category.click();
  await expect(category).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("heading", { name: /کوله‌پشتی شهری/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /Soundcore Q20i/ }),
  ).toHaveCount(0);
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "مرتب‌سازی" }).click();
    const sheet = page.getByRole("dialog", { name: "مرتب‌سازی" });
    await sheet.getByRole("combobox").selectOption("price-asc");
    await sheet.getByRole("button", { name: "اعمال مرتب‌سازی" }).click();
  } else {
    await page.locator('select[name="sort"]').selectOption("price-asc");
    await page.getByRole("button", { name: "اعمال فیلترها" }).click();
  }
  await expect(page).toHaveURL(/sort=price-asc/);
  expect(new URL(page.url()).searchParams.get("category")).toBe("travel");
  await expect(
    page.getByRole("heading", { name: /کوله‌پشتی شهری/ }),
  ).toBeVisible();
});

test("counts down to a real timed offer and hides the timer outside that category", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/store/deals");
  await expect(page.getByRole("banner").getByRole("searchbox")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  const countdown = page.getByRole("timer", {
    name: "زمان باقی‌مانده تا پایان نزدیک‌ترین تخفیف",
  });
  await expect(countdown).toBeVisible();
  const before = await countdown.locator("bdi").innerText();
  await page.clock.fastForward(2_000);
  await expect(countdown.locator("bdi")).not.toHaveText(before);
  await page
    .getByRole("navigation", { name: "دسته‌بندی‌ها", exact: true })
    .getByRole("link", { name: "سفر و فضای باز" })
    .click();
  await expect(countdown).toHaveCount(0);
});
