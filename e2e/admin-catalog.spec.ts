import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

const adminPassword = process.env.PLAYWRIGHT_PREVIEW_ADMIN_PASSWORD;
const fixtureProduct = "764e1eb0-ad49-4a87-8f92-200000000001";

async function login(
  page: Page,
  target: string,
  username: string,
  password: string,
) {
  await page.goto(target, { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/login\?redirectTo=/);
  await page.getByLabel("نام کاربری").fill(username);
  await page.getByLabel("رمز عبور").fill(password);
  await page.getByRole("button", { name: "ورود", exact: true }).click();
}

test("staff without catalog permissions cannot open catalog pages or change inventory", async ({
  page,
}) => {
  test.skip(!adminPassword, "Requires the seeded reviewer stack");
  await login(
    page,
    "/admin/products",
    "preview-member",
    "OriginalPalPreviewMember!",
  );
  await expect(page).toHaveURL(/\/403$/);
  for (const route of [
    "/admin/brands",
    "/admin/attributes",
    `/admin/products/${fixtureProduct}/catalog`,
  ]) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/403$/);
  }
  const rejected = await page.request.post("/api/admin/inventory", {
    data: {
      id: randomUUID(),
      variantId: fixtureProduct,
      delta: 1,
      reason: "بازشماری",
    },
  });
  expect(rejected.status()).toBe(403);
});

test("mobile staff drawer restores focus and follows catalog navigation", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile" || !adminPassword,
    "Requires the seeded mobile reviewer stack",
  );
  await login(page, "/admin/products", "admin", adminPassword!);
  await expect(page).toHaveURL(/\/admin\/products$/);
  const account = page.getByRole("button", { name: "منوی حساب کاربری" });
  await expect(account.locator("svg.lucide-user-round")).toBeVisible();
  await page
    .getByRole("searchbox", { name: "جست‌وجو در محصولات" })
    .fill("PREVIEW-۰۰۱");
  await expect(page.getByRole("heading", { name: /Soundcore/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Buds/ })).toHaveCount(0);
  await page
    .getByRole("combobox", { name: "وضعیت", exact: true })
    .selectOption("Draft");
  await expect(page.getByText("رکوردی با این فیلترها پیدا نشد.")).toBeVisible();
  const menu = page.getByRole("button", { name: "منوی مدیریت" });
  await menu.click();
  const drawer = page.getByRole("dialog", { name: "پنل مدیریت" });
  await expect(
    drawer.getByRole("link", { name: "محصولات", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    drawer.getByRole("link", { name: "محصولات", exact: true }).locator("svg"),
  ).toBeVisible();
  const closedOffset = await drawer.evaluate((element) => {
    element.style.transition = "none";
    element.setAttribute("data-starting-style", "");
    const offset = Number.parseFloat(getComputedStyle(element).translate);
    element.removeAttribute("data-starting-style");
    element.style.removeProperty("transition");
    return offset;
  });
  expect(closedOffset).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await drawer.getByRole("link", { name: "برندها", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/brands$/);
  await expect(drawer).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "مدیریت برندها" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("publishes an edited draft and sells the newly stocked variant", async ({
  page,
  browser,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop" ||
      !adminPassword ||
      process.env.PLAYWRIGHT_RUN_STORE_MUTATIONS !== "1",
    "Requires disposable reviewer data",
  );
  test.setTimeout(90_000);
  const suffix = randomUUID().slice(0, 8);
  const slug = `catalog-review-${suffix}`;
  const name = `اسپیکر سفری ${suffix}`;
  const sku = `REVIEW-${suffix}`;
  const model = "رنگ آبی نفتی";
  const reason = `رسید انبار اسپیکر سفری ${suffix}`;
  await login(page, "/admin/products/new", "admin", adminPassword!);
  await expect(page).toHaveURL(/\/admin\/products\/new$/);
  await page.getByLabel("نام محصول", { exact: true }).fill(name);
  await page.getByLabel("کد کالا (SKU)").fill(sku);
  await page.getByLabel("نشانی محصول").fill(slug);
  await page.getByLabel("قیمت (تومان)").fill("3600000");
  await page
    .getByLabel("توضیحات")
    .fill("اسپیکر ضدآب مناسب سفر با کابل USB-C در بسته.");
  const created = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/products" &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "ذخیره پیش‌نویس" }).click();
  const result = await created;
  expect(result.status()).toBe(201);
  const { id } = await result.json();
  await expect(page).toHaveURL(new RegExp(`/admin/products/${id}/edit$`));
  await expect(
    page.getByRole("link", { name: "جزئیات کاتالوگ" }),
  ).toBeVisible();
  const staffNav = page.getByRole("navigation", { name: "ناوبری مدیریت" });
  await expect(
    staffNav.getByRole("link", { name: "محصولات", exact: true }),
  ).toHaveAttribute("aria-current", "page");

  await page.goto("/admin/brands");
  const brand = page.locator("form").filter({
    has: page.getByRole("heading", { name: "برند جدید", exact: true }),
  });
  await brand.getByLabel("نشانی برند (انگلیسی)").fill(slug);
  await brand.getByLabel("نام برند").fill(`آوای سفر ${suffix}`);
  await brand.getByRole("button", { name: "ذخیره برند" }).click();
  await expect(brand.getByRole("status")).toHaveText("برند ذخیره شد.");

  await page.goto(`/admin/products/${id}/catalog`);
  await page
    .getByRole("combobox", { name: "برند محصول", exact: true })
    .fill(slug);
  await page.getByRole("option", { name: new RegExp(suffix) }).click();
  await page.getByRole("button", { name: "افزودن تصویر" }).click();
  await page
    .getByRole("combobox", { name: "تصویر گالری 1", exact: true })
    .fill("jbl-go-4");
  await page.getByRole("option", { name: "jbl-go-4.webp" }).click();
  await page
    .locator("#catalog-details")
    .getByLabel("متن جایگزین تصویر (alt)", { exact: true })
    .fill("نمای روبه‌روی اسپیکر سفری آبی");
  await page.getByRole("button", { name: "افزودن ویژگی" }).click();
  await page.getByLabel("شناسه ویژگی").fill("ip-rating");
  await page.getByLabel("عنوان ویژگی").fill("مقاومت در برابر آب");
  await page.getByLabel("مقدار ویژگی").fill("IP67");
  await page.getByLabel("در فیلترهای فروشگاه نمایش داده شود").check();
  await page.getByRole("button", { name: "افزودن مدل" }).click();
  await page.getByLabel("کد مدل").fill(`${sku}-BLUE`);
  await page.getByLabel("نام مدل").fill(model);
  await page.getByLabel("قیمت مدل (تومان)").fill("3900000");
  await page.getByRole("button", { name: "ذخیره جزئیات کاتالوگ" }).click();
  await expect(page.getByRole("status")).toHaveText("جزئیات محصول ذخیره شد.");

  await page.goto(`/admin/products/${id}/preview`);
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  await expect(
    page.getByRole("img", { name: "نمای روبه‌روی اسپیکر سفری آبی" }),
  ).toBeVisible();
  await expect(page.getByText("IP67", { exact: true })).toBeVisible();
  await expect(page.getByText(new RegExp(model))).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  const shopper = await browser.newPage();
  try {
    await shopper.goto(`/store/product/${slug}`);
    await expect(
      shopper.locator('meta[name="robots"]').first(),
    ).toHaveAttribute("content", /noindex/);
    const assigned = await page.request.put("/api/admin/categories", {
      data: {
        categoryId: "764e1eb0-ad49-4a87-8f92-100000000004",
        productId: id,
        assigned: true,
      },
    });
    expect(assigned.ok()).toBe(true);
    await page.goto(`/admin/products/${id}/edit`);
    await page.getByLabel("وضعیت", { exact: true }).selectOption("Published");
    await page.getByRole("button", { name: "ذخیره تغییرات" }).click();
    await expect(page.getByText("اطلاعات پایه ذخیره شد.")).toBeVisible();

    await shopper.goto(`/store/product/${slug}`);
    const variant = shopper.getByRole("combobox", {
      name: "انتخاب مدل",
      exact: true,
    });
    await variant.fill(model);
    await shopper.getByRole("option", { name: new RegExp(model) }).click();
    const add = shopper.getByRole("button", { name: "افزودن به سبد خرید" });
    await expect(add).toHaveCount(0);

    await page.goto("/admin/inventory");
    await page
      .getByRole("combobox", { name: "محصول (کد کالا)", exact: true })
      .fill(`${sku}-BLUE`);
    await page.getByRole("option", { name: new RegExp(`${sku}-BLUE`) }).click();
    await page.getByLabel("تغییر تعداد").fill("5");
    await page.getByLabel("دلیل تغییر").fill(reason);
    await page.getByRole("button", { name: "ثبت تغییر موجودی" }).click();
    await expect(page.getByText(reason, { exact: true })).toBeVisible();

    await shopper.goto(
      `/store/search?q=${suffix}&brand=${slug}&spec=ip-rating%3AIP67&stock=1`,
    );
    await expect(
      shopper.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
    await shopper.goto(`/store/product/${slug}`);
    await variant.fill(model);
    await shopper.getByRole("option", { name: new RegExp(model) }).click();
    const cartResponse = shopper.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/store/cart" &&
        response.request().method() === "PUT",
    );
    await add.click();
    expect((await cartResponse).ok()).toBe(true);

    await shopper.goto("/store/checkout/shipping");
    await shopper.getByLabel("استان", { exact: true }).fill("تهران");
    await shopper.getByLabel("شهر", { exact: true }).fill("تهران");
    const quote = shopper.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/store/checkout/shipping" &&
        response.request().method() === "POST",
    );
    await shopper.getByRole("button", { name: "محاسبه هزینه ارسال" }).click();
    const shipping = await quote;
    expect(shipping.ok()).toBe(true);
    expect(Number((await shipping.json()).itemsTotalToman)).toBe(3900000);
  } finally {
    await shopper.close();
  }
});

test("admin login opens the dashboard with one shared navigation", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop" || !adminPassword,
    "Requires the seeded desktop reviewer stack",
  );
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByLabel("نام کاربری").fill("admin");
  await page.getByLabel("رمز عبور").fill(adminPassword!);
  await page.getByRole("button", { name: "ورود", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/, { timeout: 20_000 });
  await expect(
    page.getByRole("heading", { name: "داشبورد", exact: true }),
  ).toBeVisible();
  const sidebar = page.getByRole("complementary");
  await expect(sidebar.locator("header")).toHaveText("پنل مدیریت");
  const account = sidebar.getByRole("button", { name: "منوی حساب کاربری" });
  await expect(account).toBeVisible();
  const header = await sidebar.locator("header").boundingBox();
  const icon = await account.boundingBox();
  expect(icon!.x).toBeLessThan(header!.x + header!.width / 2);
  expect((await sidebar.boundingBox())!.y).toBe(0);
  await expect(
    page
      .getByRole("region", { name: "سفارش‌های اخیر" })
      .getByRole("rowheader")
      .first(),
  ).toBeVisible();
  await expect(
    page.getByText("پرداخت‌های ثبت‌شده در ۷ روز گذشته"),
  ).toBeVisible();
  await expect(page.getByRole("complementary")).toHaveCount(1);
  const navigation = page.getByRole("navigation", { name: "ناوبری مدیریت" });
  await expect(
    navigation.getByRole("link", { name: "پیشخوان", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await navigation.getByRole("link", { name: "محصولات", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/products$/);
  await expect(page.getByRole("complementary")).toHaveCount(1);
  await page.goto("/");
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
});

test("shows product sections together and preserves legacy deep links", async ({
  page,
}) => {
  test.skip(!adminPassword, "Requires the seeded reviewer stack");
  const session = await page.request.post("/api/auth/login", {
    data: { username: "admin", password: adminPassword },
  });
  expect(session.ok()).toBe(true);
  await page.goto(`/admin/products/${fixtureProduct}/seo`);
  const inset = await page
    .locator("[data-admin-content]")
    .evaluate((element) => {
      const styles = getComputedStyle(element);
      return [
        styles.paddingInlineStart,
        styles.paddingInlineEnd,
        styles.paddingTop,
      ];
    });
  const horizontal = page.viewportSize()!.width >= 768 ? "32px" : "16px";
  expect(inset).toEqual([
    horizontal,
    horizontal,
    page.viewportSize()!.width >= 768 ? "24px" : "16px",
  ]);
  const sections = page.getByRole("navigation", { name: "بخش‌های فرم محصول" });
  await expect(page).toHaveURL(
    new RegExp(`/admin/products/${fixtureProduct}/edit#search-settings$`),
  );
  for (const [label, fragment] of [
    ["تخفیف", "product-discount"],
    ["جزئیات کاتالوگ", "catalog-details"],
    ["اطلاعات پایه", "product-basics"],
  ]) {
    await sections.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(
      new RegExp(`/admin/products/${fixtureProduct}/edit#${fragment}$`),
    );
  }
  await expect(
    page.getByRole("heading", { name: /جزئیات کاتالوگ/ }),
  ).toBeVisible();
  await expect(page.getByLabel("تیتر اصلی صفحه (H1)")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "ذخیره تنظیمات" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("uploads a gallery image and serves it to a signed-out shopper", async ({
  page,
  request,
}) => {
  test.skip(!adminPassword, "Requires the seeded reviewer stack");
  expect(
    (
      await page.request.post("/api/auth/login", {
        data: { username: "admin", password: adminPassword },
      })
    ).ok(),
  ).toBe(true);
  await page.goto(`/admin/products/${fixtureProduct}/catalog`);
  await page.getByRole("button", { name: "افزودن تصویر" }).click();
  const file = await request.get("/preview-products/jbl-go-4.webp");
  expect(file.ok()).toBe(true);
  const uploadResponse = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/catalog-media" &&
      response.request().method() === "POST",
  );
  await page
    .locator("#catalog-details")
    .getByLabel("بارگذاری از دستگاه")
    .last()
    .setInputFiles({
      name: "reviewer-speaker.webp",
      mimeType: "image/webp",
      buffer: await file.body(),
    });
  const result = await uploadResponse;
  expect(result.status()).toBe(201);
  const option = (await result.json()) as { value: string; label: string };
  await expect(
    page.getByRole("combobox", { name: /^تصویر گالری/ }).last(),
  ).toHaveValue(option.label);
  const image = await request.get(option.value);
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toBe("image/webp");
  await page.goto("/admin/banners");
  await expect(page.getByRole("table", { name: "بنرها" })).toBeVisible();
});
