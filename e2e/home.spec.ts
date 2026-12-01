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
  await page.getByRole("button", { name: "پیشنهاد بعدی" }).focus();
  await page.keyboard.press("Enter");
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

test("keeps the home header and product rails reachable in keyboard order", async ({
  page,
}, testInfo) => {
  await page.goto("/store");
  const header = page.getByRole("banner");
  if (testInfo.project.name === "desktop") {
    const brand = header.getByRole("link", { name: "اورجینال پل، صفحه اصلی" });
    await brand.focus();
    await page.keyboard.press("Tab");
    await expect(header.getByRole("searchbox")).toBeFocused();
    const cart = header.getByRole("link", { name: /سبد خرید/ });
    await cart.focus();
    await page.keyboard.press("Tab");
    await expect(
      header
        .getByRole("navigation", { name: "ناوبری فروشگاه" })
        .getByRole("link", { name: "دسته‌بندی‌ها" }),
    ).toBeFocused();
  } else {
    await header.getByRole("button", { name: "منو" }).focus();
    await page.keyboard.press("Tab");
    await expect(
      header.getByRole("link", { name: "اورجینال پل، صفحه اصلی" }),
    ).toBeFocused();
    await header.getByRole("link", { name: /سبد خرید/ }).focus();
    await page.keyboard.press("Tab");
    await expect(header.getByRole("searchbox")).toBeFocused();
    const shortcuts = page.getByRole("navigation", {
      name: "دسترسی سریع فروشگاه",
    });
    await expect(shortcuts.getByRole("link", { name: "خانه" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(
      shortcuts.getByRole("link", { name: "دسته‌ها" }),
    ).toHaveAttribute("href", "/store/categories");
  }
  await expect(page.getByRole("contentinfo")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  const main = page.getByRole("main");
  await expect(main.getByRole("timer")).toBeVisible();
  const offerRail = main.getByRole("region", { name: "پیشنهادهای ویژه" });
  const groupedCategories = main.getByRole("region", { name: "دسته‌بندی‌ها" });
  const categoriesFollowOffers = await offerRail.evaluate(
    (offer, categoryId) => {
      const category = document.getElementById(categoryId!)?.closest("section");
      return Boolean(
        category &&
        offer.compareDocumentPosition(category) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      );
    },
    await groupedCategories.getAttribute("aria-labelledby"),
  );
  expect(categoriesFollowOffers).toBe(testInfo.project.name === "mobile");

  await expect(
    main
      .getByRole("region", { name: "پیشنهادهای ویژه" })
      .getByRole("heading", { name: /Q20i/ }),
  ).toBeVisible();
  await expect(
    main
      .getByRole("region", { name: "پیشنهاد برای شما" })
      .getByRole("heading", { name: /یوگرین/ })
      .first(),
  ).toBeVisible();
  await expect(
    main.getByRole("region", { name: "راهنماهای خرید" }),
  ).toBeVisible();
});
