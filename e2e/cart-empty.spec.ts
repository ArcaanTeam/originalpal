import { expect, test } from "@playwright/test";

test("empty cart offers seeded bestsellers and a sign-in path back to the cart", async ({
  page,
}) => {
  await page.goto("/store/cart");
  const empty = page.getByRole("region", { name: "سبد خرید شما خالی است." });
  await expect(empty).toBeVisible();
  await expect(empty.getByRole("link", { name: "شروع خرید" })).toHaveAttribute(
    "href",
    "/store/products",
  );
  await expect(
    page
      .getByRole("region", { name: "پرفروش‌ها" })
      .getByRole("link", { name: /یوگرین/ })
      .first(),
  ).toBeVisible();
  await empty.getByRole("link", { name: "ورود به حساب" }).click();
  await expect(
    page.getByRole("heading", { name: "ورود یا ثبت‌نام" }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get("returnTo")).toBe("/store/cart");
});

test("the cart hides its empty state and recommendations after adding a product", async ({
  page,
}) => {
  await page.goto("/store/product/soundcore-q20i");
  const add = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/store/cart" &&
      response.request().method() === "PUT",
  );
  await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
  expect((await add).ok()).toBe(true);

  await page.goto("/store/cart");
  await expect(page.getByRole("link", { name: /Q20i/ })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "سبد خرید شما خالی است." }),
  ).toHaveCount(0);
  await expect(page.getByRole("region", { name: "پرفروش‌ها" })).toHaveCount(0);
});
