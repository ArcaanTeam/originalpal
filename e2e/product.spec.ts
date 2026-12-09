import { expect, test } from "@playwright/test";

test("loads seeded photos and switches the gallery by keyboard", async ({
  page,
}) => {
  await page.goto("/store/product/soundcore-q20i");
  const front = "نمای سه‌ربع هدفون مشکی Soundcore Q20i";
  const controls = "نمای دکمه‌ها و درگاه شارژ هدفون Soundcore Q20i";
  const thumbnail = page.getByRole("button", { name: front, exact: true });
  await expect(
    page.getByRole("img", { name: front, exact: true }),
  ).toBeVisible();

  await thumbnail.focus();
  await page.keyboard.press("ArrowLeft");
  const selected = page.getByRole("button", { name: controls, exact: true });
  await expect(selected).toBeFocused();
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  const image = page.getByRole("img", { name: controls, exact: true });
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
});

test("changes a seeded cable variant and adds the selected SKU to the cart", async ({
  page,
}) => {
  await page.goto("/store/product/ugreen-usbc-cable");
  await page
    .getByRole("combobox", { name: "انتخاب مدل", exact: true })
    .fill("طول ۲ متر");
  await page.getByRole("option", { name: new RegExp("طول ۲ متر") }).click();
  await expect(page.getByText("PREVIEW-006-2M", { exact: true })).toBeVisible();
  await expect(page.getByText(/۵۹۰[٬,]۰۰۰/).first()).toBeVisible();
  const added = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/store/cart" &&
      response.request().method() === "PUT",
  );
  await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
  expect((await added).ok()).toBe(true);
  await page.goto("/store/cart");
  await expect(page.getByText(/طول ۲ متر/).first()).toBeVisible();
});

test("prevents adding the seeded out-of-stock color", async ({ page }) => {
  await page.goto("/store/product/soundcore-q20i");
  const variants = page.getByRole("combobox", {
    name: "انتخاب مدل",
    exact: true,
  });
  const add = page.getByRole("button", { name: "افزودن به سبد خرید" });
  await expect(add).toBeVisible();

  await variants.fill("رنگ سفید");
  await page.getByRole("option", { name: new RegExp("رنگ سفید") }).click();
  await expect(
    page.getByText("PREVIEW-001-WHITE", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("ناموجود", { exact: true })).toBeVisible();
  await expect(add).toHaveCount(0);

  await variants.fill("رنگ آبی");
  await page.getByRole("option", { name: new RegExp("رنگ آبی") }).click();
  await expect(
    page.getByText("PREVIEW-001-BLUE", { exact: true }),
  ).toBeVisible();
  await expect(add).toBeEnabled();
});

test("shows approved review notes and keeps pending notes private", async ({
  page,
}) => {
  await page.goto("/store/product/soundcore-q20i");
  await expect(
    page.getByText("وزن کم و اتصال پایدار به دو دستگاه", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("کیف حمل همراه هدفون نیست", { exact: true }),
  ).toBeVisible();

  await page.goto("/store/product/redmi-buds-5");
  await expect(
    page.getByRole("region", { name: "دیدگاه‌های خریداران" }),
  ).toBeVisible();
  const anonymousReview = page
    .getByRole("region", { name: "دیدگاه‌های خریداران" })
    .locator("li")
    .filter({
      has: page.getByRole("heading", { name: "کیس سبک برای استفاده روزمره" }),
    });
  await expect(anonymousReview.getByText(/کاربر فروشگاه/)).toBeVisible();
  await expect(
    page.getByText("صدای میکروفون در خیابان کمی ضعیف است", { exact: true }),
  ).toHaveCount(0);
});

test("shares the public link and jumps to reviews and specifications", async ({
  page,
}) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/store/product/soundcore-q20i?source=preview");
  await page.getByRole("button", { name: "اشتراک‌گذاری محصول" }).click();
  await expect(page.getByText("پیوند محصول کپی شد.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
    /\/store\/product\/soundcore-q20i$/,
  );
  const sections = page.getByRole("navigation", { name: "بخش‌های محصول" });
  await sections.getByRole("link", { name: "دیدگاه‌ها" }).click();
  await expect(page).toHaveURL(/#product-reviews$/);
  await sections.getByRole("link", { name: "مشخصات فنی" }).click();
  await expect(page).toHaveURL(/#product-specifications$/);
});

test("uses seeded product SEO fields and serves the product video range", async ({
  page,
}) => {
  await page.goto("/store/product/soundcore-q20i");
  await expect(page).toHaveTitle(/^هدفون انکر Q20i \| اورجینال‌پل/);
  await expect(
    page.getByRole("heading", {
      name: "هدفون بی‌سیم انکر Soundcore Q20i",
      level: 1,
    }),
  ).toBeVisible();
  const video = page.locator("video[aria-label='ویدیوی معرفی محصول']");
  const source = await video.getAttribute("src");
  expect(source).toBeTruthy();
  const response = await page.request.get(source!, {
    headers: { Range: "bytes=0-63" },
  });
  expect(response.status()).toBe(206);
  expect(response.headers()["content-type"]).toBe("video/mp4");
  expect(await response.body()).toHaveLength(64);
  await page.goto("/store/search?q=" + encodeURIComponent("صدای همراه"));
  await expect(
    page.getByRole("link", { name: /Soundcore Q20i/ }).first(),
  ).toBeVisible();
});
