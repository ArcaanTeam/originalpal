import { expect, test } from "@playwright/test";

test("guest can retry payment for a seeded product and open the receipt", async ({
  page,
}) => {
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
  await page.getByLabel("استان", { exact: true }).fill("تهران");
  await page.getByLabel("شهر", { exact: true }).fill("تهران");
  await page.getByRole("button", { name: "محاسبه هزینه ارسال" }).click();
  await page.getByLabel("نام گیرنده").fill("آوا نمونه");
  await page.getByLabel("شماره همراه").fill("09000000000");
  await page.getByLabel("کد پستی").fill("1234567890");
  await page.getByLabel("نشانی کامل").fill("یوسف‌آباد، خیابان نمونه، پلاک ۲");
  await page.locator('input[name="acknowledged"]').check();
  await page
    .getByRole("button", { name: "ثبت سفارش در انتظار پرداخت" })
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

  await page.getByRole("button", { name: "انجام پرداخت آزمایشی" }).click();
  await expect(page).toHaveURL(/\/store\/checkout\/success\?order=/);
  await expect(
    page.getByRole("heading", { name: "سفارش ثبت و تأیید شد" }),
  ).toBeVisible();

  await page.goto(`/store/orders/${orderId}/receipt`);
  await expect(page.getByRole("button", { name: "چاپ رسید" })).toBeVisible();
});
