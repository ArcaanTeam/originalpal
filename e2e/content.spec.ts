import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

test("submits a contact message and keeps unpublished editorial content private", async ({
  page,
}) => {
  await page.goto("/store/contact");
  await page.getByLabel("نام", { exact: true }).fill("آوا نمونه");
  await page
    .getByLabel("ایمیل", { exact: true })
    .fill(`ava-${randomUUID()}@example.test`);
  await page
    .getByLabel("موضوع", { exact: true })
    .fill("پرسش دربارهٔ شرایط ارسال");
  await page
    .getByLabel("متن پیام", { exact: true })
    .fill("لطفاً بگویید سفارش هدفون به تهران چند روزه تحویل داده می‌شود.");
  await page.getByRole("button", { name: "ارسال پیام" }).click();
  await expect(
    page.getByText("پیام شما ثبت شد.", { exact: true }),
  ).toBeVisible();

  await page.goto("/store/magazine/portable-speaker-draft");
  await expect(
    page.getByRole("heading", { name: "صفحه پیدا نشد" }),
  ).toBeVisible();
  await expect(page.locator('head meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("searches published FAQ answers and clears an unmatched query", async ({
  page,
}) => {
  await page.goto("/store/faq");
  const search = page.getByRole("searchbox", {
    name: "جست‌وجو در پرسش‌های متداول",
  });
  await search.fill("کیف پول");
  await expect(page.getByText("بازپرداخت کیف پول را کجا ببینم؟")).toBeVisible();
  await expect(
    page.getByText("هزینهٔ ارسال سفارش چگونه محاسبه می‌شود؟"),
  ).toHaveCount(0);
  await search.fill("نمونه‌ناموجود");
  await expect(page.getByText("پرسشی با این عبارت پیدا نشد.")).toBeVisible();
  await page.getByRole("button", { name: "پاک کردن جست‌وجو" }).click();
  await expect(
    page.getByText("هزینهٔ ارسال سفارش چگونه محاسبه می‌شود؟"),
  ).toBeVisible();
});

test("links published magazine articles and shows the legal revision date", async ({
  page,
}) => {
  await page.goto("/store/magazine/headphone-fit-for-commutes");
  await expect(page.getByRole("region", { name: "مطالب مرتبط" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "اشتراک‌گذاری مقاله" }),
  ).toBeVisible();
  await page.goto("/store/pages/terms");
  await expect(
    page.getByText("آخرین به‌روزرسانی", { exact: false }),
  ).toBeVisible();
});
