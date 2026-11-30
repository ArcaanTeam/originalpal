import { expect, test } from "@playwright/test";

const accountPath = "/store/account/orders";
const customerCode = process.env.PLAYWRIGHT_PREVIEW_OTP;
const shippedOrder = "/store/orders/764e1eb0-ad49-4a87-8f92-400000000003";

test("guest sees the customer sign-in flow for private order history", async ({
  page,
}) => {
  await page.goto(accountPath);
  await expect(
    page.getByRole("heading", { name: "ورود یا ثبت‌نام" }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get("returnTo")).toBe(accountPath);
});

test("customer signs in and opens a seeded shipped order", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "The preview OTP is shared");
  test.skip(!customerCode, "Set PLAYWRIGHT_PREVIEW_OTP to the preview code");

  await page.goto(accountPath);
  await page.getByLabel("شماره همراه").fill("09000000000");
  await page.getByRole("button", { name: "ارسال کد", exact: true }).click();
  await page.getByLabel("کد تأیید").fill(customerCode!);
  await page.getByRole("button", { name: "تأیید و ورود" }).click();

  await expect(
    page.getByRole("heading", { name: "سفارش‌های من" }),
  ).toBeVisible();
  await expect(page).toHaveURL(new RegExp(accountPath + "$"));
  await page.locator(`a[href="${shippedOrder}"]`).click();
  await expect(page).toHaveURL(new RegExp(shippedOrder + "$"));
  await expect(
    page.getByText("ارسال‌شده", { exact: true }).first(),
  ).toBeVisible();
});
