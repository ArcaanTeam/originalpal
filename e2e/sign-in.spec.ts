import { expect, test } from "@playwright/test";

test("lets a shopper correct their mobile number after requesting a code", async ({
  page,
}) => {
  const submitted: string[] = [];
  await page.route("**/api/store/customer/auth", async (route) => {
    const { action, mobile } = route.request().postDataJSON();
    expect(action).toBe("issue");
    submitted.push(mobile);
    await route.fulfill({
      json: {
        id: "00000000-0000-4000-8000-000000000001",
        resendAfterSeconds: 60,
      },
    });
  });
  await page.goto("/store/account/profile");
  const number = page.getByLabel("شماره همراه");
  await number.fill("09000000001");
  await page.getByRole("button", { name: "ارسال کد", exact: true }).click();
  await expect(page.getByLabel("کد تأیید")).toBeVisible();

  await page.getByRole("button", { name: "ویرایش شماره", exact: true }).click();
  await expect(number).toBeFocused();
  await expect(number).toBeEditable();
  await expect(number).toHaveValue("09000000001");
  await expect(page.getByLabel("کد تأیید")).toHaveCount(0);

  await number.fill("09000000000");
  await page.getByRole("button", { name: "ارسال کد", exact: true }).click();
  await expect(page.getByLabel("کد تأیید")).toBeVisible();
  expect(submitted).toEqual(["09000000001", "09000000000"]);
});
