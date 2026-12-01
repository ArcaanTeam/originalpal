import { expect, test } from "@playwright/test";

test("searches the seeded storefront and renders a real 404", async ({
  page,
}) => {
  const staffAuthRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/auth/")) {
      staffAuthRequests.push(request.url());
    }
  });

  await page.goto("/store");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const search = page.getByRole("searchbox");
  await search.fill("Soundcore");
  const suggestions = page.getByRole("list", { name: "پیشنهادهای جست‌وجو" });
  await expect(suggestions.getByRole("link", { name: /Q20i/ })).toBeVisible();
  await search.press("Enter");
  await expect(page).toHaveURL(/\/store\/search\?q=Soundcore/);
  await expect(
    page.getByRole("heading", { name: /Soundcore/, level: 1 }),
  ).toBeVisible();

  await expect(page.getByRole("searchbox")).toHaveCount(1);

  const response = await page.goto("/store/absent-preview-route");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "صفحه پیدا نشد" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(
    page.getByRole("link", { name: "اورجینال پل، صفحه اصلی" }),
  ).toBeVisible();
  const mobileTabs = page.getByRole("navigation", {
    name: "دسترسی سریع فروشگاه",
  });
  if (page.viewportSize()!.width < 640) {
    await expect(mobileTabs).toBeVisible();
  } else {
    await expect(mobileTabs).toBeHidden();
  }
  const recovery = page.getByRole("main");
  const recommendations = recovery.getByRole("region", {
    name: "پیشنهاد برای شما",
  });
  await expect(
    recommendations.getByRole("link", { name: /مشاهده محصول/ }),
  ).toHaveCount(4);
  await expect(recommendations.getByRole("img").first()).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect(
    recovery.getByRole("link", { name: "مشاهده تخفیف‌ها" }),
  ).toHaveAttribute("href", "/store/deals");
  await expect(
    recovery.getByRole("link", { name: "دسته‌بندی‌ها" }),
  ).toHaveAttribute("href", "/store/categories");
  const recoverySearch = recovery.getByRole("searchbox");
  await recoverySearch.fill("Soundcore");
  await recoverySearch.press("Enter");
  await expect(page).toHaveURL(/\/store\/search\?q=Soundcore/);
  await expect(
    page.getByRole("heading", { name: /Soundcore/, level: 1 }),
  ).toBeVisible();
  expect(staffAuthRequests).toEqual([]);
});

test("mobile menu restores focus and the search text clears its icon", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile header controls");
  await page.goto("/store");

  const toggle = page.getByRole("button", { name: "منو" });
  await toggle.click();
  const navigation = page.getByRole("navigation", { name: "منو" });
  const catalog = navigation.getByRole("link", { name: "همه محصولات" });
  await expect(catalog).toBeVisible();
  await catalog.focus();
  await page.keyboard.press("Escape");
  await expect(navigation).toBeHidden();
  await expect(toggle).toBeFocused();

  const search = page.getByRole("searchbox");
  const iconFits = await search.evaluate((input) => {
    const icon = input.closest("form")?.querySelector("svg");
    if (!icon) return false;
    const field = input.getBoundingClientRect();
    const textStart =
      field.right -
      Number.parseFloat(getComputedStyle(input).paddingInlineStart);
    return icon.getBoundingClientRect().left > textStart;
  });
  expect(iconFits).toBe(true);
});

test("mobile filter and sort preserve each other", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile catalog sheets");
  await page.goto("/store/category/headphones?sort=price-desc");
  await page.getByRole("button", { name: "فیلترها" }).click();
  const filter = page.getByRole("dialog", { name: "فیلترها" });
  await filter.getByText("مشخصات فنی", { exact: true }).click();
  await filter.getByRole("checkbox", { name: "بلوتوث", exact: true }).check();
  await filter.getByRole("button", { name: "اعمال فیلترها" }).click();
  await expect(page).toHaveURL(/sort=price-desc/);
  await expect(
    page.locator('a[href="/store/product/redmi-buds-5"]').first(),
  ).toBeVisible();
  await expect(
    page.locator('a[href="/store/product/soundcore-q20i"]'),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "مرتب‌سازی" }).click();
  const sort = page.getByRole("dialog", { name: "مرتب‌سازی" });
  await sort.getByRole("combobox").selectOption("best-selling");
  await sort.getByRole("button", { name: "اعمال مرتب‌سازی" }).click();
  await expect(page).toHaveURL(/sort=best-selling/);
  expect(new URL(page.url()).searchParams.get("spec")).toBe("wireless:بلوتوث");
});

test("storefront navigation stays available from product to cart", async ({
  page,
}, testInfo) => {
  await page.goto("/store/product/soundcore-q20i");
  const header = page.getByRole("banner");
  await expect(
    header.getByRole("link", { name: "اورجینال پل، صفحه اصلی" }),
  ).toBeVisible();

  const mobile = testInfo.project.name === "mobile";
  const toggle = header.getByRole("button", { name: "منو" });
  if (mobile) {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }

  await header.getByRole("link", { name: /سبد خرید/ }).click();
  await expect(page).toHaveURL(/\/store\/cart$/);
  await expect(header.getByRole("link", { name: "حساب کاربری" })).toBeVisible();
  if (mobile) {
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.goBack();
    await expect(page).toHaveURL(/\/store\/product\/soundcore-q20i$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
});
