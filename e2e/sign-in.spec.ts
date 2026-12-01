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
  await expect(page.getByLabel("کد تأیید")).toBeFocused();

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

test("clears the old code and restores focus when a new code is issued", async ({
  page,
}) => {
  let issues = 0;
  await page.route("**/api/store/customer/auth", async (route) => {
    expect(route.request().postDataJSON().action).toBe("issue");
    issues += 1;
    await route.fulfill({
      json: {
        id: `00000000-0000-4000-8000-${String(issues).padStart(12, "0")}`,
        resendAfterSeconds: 2,
      },
    });
  });
  await page.clock.install();
  await page.goto("/store/account/profile");
  await page.getByLabel("شماره همراه").fill("09000000000");
  await page.getByRole("button", { name: "ارسال کد", exact: true }).click();
  const code = page.getByLabel("کد تأیید", { exact: true });
  await code.fill("123456");
  await page.clock.fastForward(2500);
  await page
    .getByRole("button", { name: "ارسال دوباره کد", exact: true })
    .click();
  await expect(code).toHaveValue("");
  await expect(code).toBeFocused();
  expect(issues).toBe(2);
});
