import { expect, test } from "@playwright/test";

test("guest can retry payment for a seeded product and open the receipt", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.goto("/store/cart");
  await expect(page.getByText("سبد خرید شما خالی است.")).toBeVisible();

  await page.goto("/store/product/soundcore-q20i");
  const add = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/store/cart" &&
      response.request().method() === "PUT",
  );
  await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
  expect((await add).ok()).toBe(true);

  await page.goto("/store/checkout/shipping");
  const progress = page.getByRole("navigation", { name: "مراحل خرید" });
  await expect(progress.locator('[aria-current="step"]')).toHaveText(/ارسال/);
  await page.getByLabel("استان", { exact: true }).fill("تهران");
  await page.getByLabel("شهر", { exact: true }).fill("تهران");
  await page.getByRole("button", { name: "محاسبه هزینه ارسال" }).click();
  await page.getByLabel("نام گیرنده").fill("آوا نمونه");
  await page.getByLabel("شماره همراه").fill("09000000000");
  await page.getByLabel("کد پستی").fill("1234567890");
  await page.getByLabel("نشانی کامل").fill("یوسف‌آباد، خیابان نمونه، پلاک ۲");
  await page.locator('input[name="acknowledged"]').check();
  await page
    .getByRole("button", { name: "مرور نهایی و ادامه به پرداخت" })
    .click();

  await expect(page).toHaveURL(/\/store\/checkout\/payment\?order=/);
  const orderId = new URL(page.url()).searchParams.get("order");
  expect(orderId).toBeTruthy();

  await page.goto(`/store/checkout/failed?order=${orderId}&payment=cancelled`);
  await expect(
    page.getByRole("heading", { name: "پرداخت کامل نشد" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "تلاش دوباره برای پرداخت" }).click();
  await expect(page).toHaveURL(/\/store\/checkout\/payment\?order=/);

  const pay = page.getByRole("button", { name: "انجام پرداخت آزمایشی" });
  await page.route(
    "**/api/store/checkout/payment/fake",
    (route) => route.fulfill({ status: 503 }),
    { times: 1 },
  );
  await pay.click();
  await expect(
    page.getByText("پرداخت آزمایشی تأیید نشد. دوباره تلاش کنید."),
  ).toBeVisible();
  await pay.click();
  await expect(page).toHaveURL(/\/store\/checkout\/success\?order=/);
  await expect(progress.locator('[aria-current="step"]')).toHaveText(
    /تأیید سفارش/,
  );
  await expect(page.getByText("شناسه پرداخت", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "سفارش ثبت و تأیید شد" }),
  ).toBeVisible();

  await page.goto(`/store/orders/${orderId}/receipt`);
  await expect(page.getByRole("button", { name: "چاپ رسید" })).toBeVisible();
});

test("rejects a stale checkout total and lets the guest quote the updated cart", async ({
  page,
}) => {
  const variantId = "764e1eb0-ad49-4a87-8f92-200000000014";
  const addDaypack = () =>
    page.request.put("/api/store/cart", {
      data: { action: "add", variantId },
    });
  const quote = async () => {
    const response = page.waitForResponse(
      (result) =>
        new URL(result.url()).pathname === "/api/store/checkout/shipping" &&
        result.request().method() === "POST",
    );
    await page.getByRole("button", { name: "محاسبه هزینه ارسال" }).click();
    const result = await response;
    expect(result.ok()).toBe(true);
    return BigInt((await result.json()).itemsTotalToman);
  };

  expect((await addDaypack()).ok()).toBe(true);
  await page.goto("/store/checkout/shipping");
  await page.getByLabel("استان", { exact: true }).fill("تهران");
  await page.getByLabel("شهر", { exact: true }).fill("تهران");
  const originalTotal = await quote();
  await page.getByLabel("نام گیرنده").fill("آوا نمونه");
  await page.getByLabel("شماره همراه").fill("09000000000");
  await page.getByLabel("کد پستی").fill("1234567890");
  await page.getByLabel("نشانی کامل").fill("یوسف‌آباد، خیابان نمونه، پلاک ۲");
  await page.locator('input[name="acknowledged"]').check();

  const changed = await page.request.put("/api/store/cart", {
    data: { action: "set", variantId, quantity: 2 },
  });
  expect(changed.ok()).toBe(true);
  const stale = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/store/checkout/order" &&
      response.request().method() === "POST",
  );
  await page
    .getByRole("button", { name: "مرور نهایی و ادامه به پرداخت" })
    .click();
  expect((await stale).status()).toBe(409);
  await expect(
    page.getByText(
      "جمع سبد تغییر کرده است. دوباره هزینه ارسال را محاسبه کنید.",
    ),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/store\/checkout\/shipping/);
  expect(await quote()).toBe(originalTotal * BigInt(2));
});

test("updates cart quantity and subtotal before the server responds", async ({
  page,
}) => {
  await page.goto("/store/product/soundcore-q20i");
  const added = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/store/cart" &&
      response.request().method() === "PUT",
  );
  await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
  expect((await added).ok()).toBe(true);
  await page.goto("/store/cart");
  const cart = await page.request.get("/api/store/cart");
  const original = BigInt((await cart.json()).subtotalToman);
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/store/cart", async (route) => {
    if (route.request().method() === "PUT") await waiting;
    await route.continue();
  });
  const result = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/store/cart" &&
      response.request().method() === "PUT",
  );
  try {
    await page.getByRole("button", { name: "افزایش تعداد" }).click();
    await expect(page.getByText("۲", { exact: true })).toBeVisible();
    await expect(page.getByRole("complementary")).toContainText(
      (original * BigInt(2)).toLocaleString("fa-IR"),
    );
  } finally {
    release();
  }
  expect((await result).ok()).toBe(true);
});
