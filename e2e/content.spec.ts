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
