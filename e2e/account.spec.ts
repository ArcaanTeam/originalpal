import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const accountPath = "/store/account/orders";
const customerCode = process.env.PLAYWRIGHT_PREVIEW_OTP;
const runStoreMutations = process.env.PLAYWRIGHT_RUN_STORE_MUTATIONS === "1";
const shippedOrder = "/store/orders/764e1eb0-ad49-4a87-8f92-400000000003";
const deliveredOrder = "/store/orders/764e1eb0-ad49-4a87-8f92-400000000004";

test("guest sees the customer sign-in flow for private order history", async ({
  page,
}) => {
  await page.goto(accountPath);
  await expect(
    page.getByRole("heading", { name: "ورود یا ثبت‌نام" }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get("returnTo")).toBe(accountPath);
});

test("keeps a seeded customer receipt private from guests", async ({
  page,
}) => {
  await page.goto(deliveredOrder + "/receipt");
  await expect(
    page.getByRole("heading", { name: "صفحه پیدا نشد" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "چاپ رسید" })).toHaveCount(0);
  const robots = page.locator('meta[name="robots"]');
  await expect(robots.first()).toHaveAttribute("content", /noindex/);
  await expect(
    page.locator('meta[name="robots"]:not([content*="noindex"])'),
  ).toHaveCount(0);
});

test("customer signs in on mobile and exercises the seeded account", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile",
    "Runs the real OTP journey once on mobile",
  );
  test.skip(!customerCode, "Set PLAYWRIGHT_PREVIEW_OTP to the preview code");
  test.setTimeout(runStoreMutations ? 120_000 : 60_000);

  await page.clock.install();
  await page.goto(accountPath);
  await page.getByLabel("شماره همراه").fill("09000000000");
  await page.getByRole("button", { name: "ارسال کد", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /ارسال دوباره تا/ }),
  ).toBeDisabled();
  await page.clock.fastForward(61_000);
  await expect(
    page.getByRole("button", { name: "ارسال دوباره کد", exact: true }),
  ).toBeEnabled();
  const persianCode = customerCode!.replace(
    /\d/g,
    (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)],
  );
  await page.getByLabel("کد تأیید", { exact: true }).fill(persianCode);
  await page.getByRole("button", { name: "تأیید و ورود" }).click();

  await expect(
    page.getByRole("heading", { name: "سفارش‌های من" }),
  ).toBeVisible();
  await expect(page).toHaveURL(new RegExp(accountPath + "$"));
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 1280, height: 900 });
  const accountMenu = page.getByRole("navigation", {
    name: "بخش‌های حساب کاربری",
  });
  await expect(
    accountMenu.getByRole("link", { name: "سفارش‌های من" }),
  ).toHaveAttribute("aria-current", "page");

  await page.locator(`a[href="${shippedOrder}"]`).click();
  await expect(page).toHaveURL(new RegExp(shippedOrder + "$"));
  await expect(
    page.getByText("ارسال‌شده", { exact: true }).first(),
  ).toBeVisible();

  await test.step("reads tracking and the receipt for the shipped order", async () => {
    const timeline = page.getByRole("region", { name: "تاریخچه ارسال" });
    await expect(timeline.getByRole("listitem")).toHaveCount(2);
    await expect(page.getByText("DEMO-IR-1002")).toBeVisible();
    await expect(
      page.getByRole("region", { name: "درخواست‌های مرجوعی" }),
    ).toHaveCount(0);
    await page.getByRole("link", { name: "رسید خرید", exact: true }).click();
    await expect(page.getByRole("button", { name: "چاپ رسید" })).toBeVisible();
    await expect(page.getByText("DEMO-IR-1002")).toBeHidden();
  });

  await test.step("keeps another customer's receipt private and shows the refund wallet", async () => {
    await page.goto(
      "/store/orders/764e1eb0-ad49-4a87-8f92-400000000002/receipt",
    );
    await expect(
      page.getByRole("heading", { name: "صفحه پیدا نشد" }),
    ).toBeVisible();
    await expect(page.getByText("شناسه پرداخت", { exact: true })).toHaveCount(
      0,
    );
    await page.goto("/store/account/wallet");
    const wallet = page.getByRole("region", { name: "گردش کیف پول" });
    await expect(
      wallet.getByRole("heading", { name: "بازپرداخت مرجوعی" }).first(),
    ).toBeVisible();
    await expect(
      wallet.locator(`a[href="${deliveredOrder}"]`).first(),
    ).toBeVisible();
  });

  if (runStoreMutations) {
    await test.step("edits the account name and sees it after a reload", async () => {
      await page.goto("/store/account/profile/edit");
      const name = page.getByLabel("نام و نام خانوادگی");
      const original = await name.inputValue();
      await name.fill("کاوه رضایی نمونه");
      await page.getByRole("button", { name: "ذخیره تغییرات" }).click();
      await expect(
        page.getByRole("status").filter({ hasText: "تغییرات ذخیره شد." }),
      ).toBeVisible();
      await page.reload();
      await expect(name).toHaveValue("کاوه رضایی نمونه");
      await name.fill(original);
      await page.getByRole("button", { name: "ذخیره تغییرات" }).click();
      await expect(
        page.getByRole("status").filter({ hasText: "تغییرات ذخیره شد." }),
      ).toBeVisible();
    });

    await test.step("creates, selects and removes an address while preserving account ownership", async () => {
      await page.goto("/store/account/addresses");
      const own = page.locator("details").filter({
        has: page.locator("summary").filter({ hasText: "محل کار" }),
      });
      await own.locator("summary").click();
      const submittedId = own.locator('input[name="id"]');
      const ownId = await submittedId.inputValue();
      await submittedId.evaluate((input) => {
        (input as HTMLInputElement).value =
          "764e1eb0-ad49-4a87-8f92-c30000000021";
      });
      await own.getByRole("button", { name: "حذف نشانی" }).click();
      await expect(own.getByRole("alert")).toHaveText("نشانی پیدا نشد.");
      await submittedId.evaluate((input, id) => {
        (input as HTMLInputElement).value = id;
      }, ownId);
      await own.locator("summary").click();

      const add = page.locator("main > div > form");
      for (const [label, value] of [
        ["عنوان نشانی", "خانهٔ آزمایش"],
        ["نام گیرنده", "کاوه نمونه"],
        ["شماره همراه", "09000000000"],
        ["استان", "تهران"],
        ["شهر", "تهران"],
        ["کد پستی", "1234567890"],
        ["نشانی", "خیابان نمونه، پلاک ۱"],
      ]) {
        await add.getByLabel(label, { exact: true }).fill(value);
      }
      await add.getByRole("button", { name: "ذخیره نشانی" }).click();
      const added = page.locator("details").filter({
        has: page.locator("summary").filter({ hasText: "خانهٔ آزمایش" }),
      });
      await added.locator("summary").click();
      await added
        .getByRole("button", { name: "انتخاب به عنوان نشانی پیش‌فرض" })
        .click();
      await expect(added.locator("summary")).toContainText("پیش‌فرض");
      await added.getByRole("button", { name: "حذف نشانی" }).click();
      await expect(added).toHaveCount(0);
      await expect(
        page.locator("main summary").filter({ hasText: "پیش‌فرض" }),
      ).toHaveCount(1);
    });
  }

  await test.step("opens the seeded wishlist and recognises the saved product", async () => {
    await page.goto("/store/account/wishlist");
    const headphone = page.getByRole("listitem").filter({
      has: page.getByRole("link", { name: /Q20i/ }),
    });
    await expect(
      headphone.getByRole("img", { name: /Soundcore Q20i/ }),
    ).toBeVisible();
    await expect(headphone.locator("del")).toBeVisible();

    await expect(
      headphone.getByRole("button", { name: "حذف از علاقه‌مندی‌ها" }),
    ).toBeVisible();
    await headphone.getByRole("link", { name: /Q20i/ }).click();
    await expect(page).toHaveURL(/\/store\/product\/soundcore-q20i$/);
    await expect(
      page.getByRole("button", { name: "حذف از علاقه‌مندی‌ها" }),
    ).toBeVisible();
  });

  if (runStoreMutations) {
    await test.step("removes a saved item and can save it again", async () => {
      await page.goto("/store/account/wishlist");
      const headphone = page.getByRole("listitem").filter({
        has: page.getByRole("link", { name: /Q20i/ }),
      });
      await headphone
        .getByRole("button", { name: "حذف از علاقه‌مندی‌ها" })
        .click();
      await expect(headphone).toHaveCount(0);
      await page.goto("/store/product/soundcore-q20i");
      await page
        .getByRole("button", { name: "افزودن به علاقه‌مندی‌ها" })
        .click();
      await expect(
        page.getByRole("button", { name: "حذف از علاقه‌مندی‌ها" }),
      ).toBeVisible();
      await page.goto("/store/account/wishlist");
      await expect(headphone).toBeVisible();
    });
  }

  await test.step("links a support ticket to the shipped order", async () => {
    await page.goto("/store/account/messages");
    const subject = "پیگیری بستهٔ آزمایشی " + randomUUID().slice(0, 8);
    await page.getByText("درخواست پشتیبانی جدید", { exact: true }).click();
    await page.getByLabel("موضوع", { exact: true }).fill(subject);
    await page
      .getByRole("combobox", { name: "سفارش مرتبط (اختیاری)", exact: true })
      .fill(shippedOrder.split("/").at(-1)!);
    await page.getByRole("option").click();
    await page
      .getByLabel("متن پیام", { exact: true })
      .fill("لطفاً وضعیت و زمان تحویل بسته را بررسی کنید.");
    await page
      .getByRole("button", { name: "ثبت درخواست", exact: true })
      .click();
    await expect(
      page.getByText("درخواست شما ثبت شد.", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.locator("summary").filter({ hasText: subject }),
    ).toBeVisible();
  });

  await test.step("offers a return for the remaining delivered line at mobile width", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(deliveredOrder);
    const returns = page.getByRole("region", { name: "درخواست‌های مرجوعی" });
    const flask = returns.locator("summary").filter({ hasText: /فلاسک/ });
    await expect(flask).toBeVisible();
    await expect(
      returns.locator("summary").filter({ hasText: /تایم‌مور/ }),
    ).toHaveCount(0);
    await flask.click();
    await expect(
      returns.getByRole("spinbutton", { name: "تعداد" }),
    ).toHaveAttribute("max", "1");
    await expect(
      returns.getByRole("button", { name: "ثبت درخواست مرجوعی" }),
    ).toBeVisible();
    await returns
      .getByRole("link", { name: "مشاهده درخواست‌های مرجوعی من" })
      .click();
    await expect(
      page.getByText("وجه بازپرداخت شد", { exact: true }).first(),
    ).toBeVisible();
    const newRequest = page.getByRole("region", {
      name: "درخواست مرجوعی جدید",
    });
    await expect(
      newRequest.locator('a[href$="400000000011#return-section"]'),
    ).toHaveCount(0);
    await newRequest
      .locator(`a[href="${deliveredOrder}#return-section"]`)
      .click();
    await expect(page).toHaveURL(
      new RegExp(deliveredOrder + "#return-section$"),
    );
  });

  await test.step("hides return controls and rejects a request for an older delivery", async () => {
    const orderId = "764e1eb0-ad49-4a87-8f92-400000000011";
    await page.goto(`/store/orders/${orderId}`);
    const returns = page.getByRole("region", { name: "درخواست‌های مرجوعی" });
    await expect(
      returns.getByText("مهلت درخواست مرجوعی تا ۷ روز پس از تحویل است."),
    ).toBeVisible();
    await expect(
      returns.getByRole("button", { name: "ثبت درخواست مرجوعی" }),
    ).toHaveCount(0);
    const response = await page.request.post("/api/store/customer/returns", {
      data: {
        orderId,
        variantId: "764e1eb0-ad49-4a87-8f92-200000000005",
        quantity: 1,
        reason: "کالا آسیب دیده است",
        description: "",
      },
    });
    expect(response.status()).toBe(409);
    expect(await response.json()).toMatchObject({
      reason: "return_window_closed",
    });
  });

  if (runStoreMutations) {
    await test.step("submits a return and adds evidence on a fresh preview database", async () => {
      await page.goto(deliveredOrder);
      const returns = page.getByRole("region", { name: "درخواست‌های مرجوعی" });
      await returns.locator("summary").filter({ hasText: /فلاسک/ }).click();
      const reason = "درپوش فلاسک در بسته آسیب دیده است";
      await returns.getByLabel("دلیل", { exact: true }).fill(reason);
      await returns
        .getByLabel("توضیحات (اختیاری)")
        .fill("روی لبهٔ درپوش یک فرورفتگی دیده می‌شود.");
      const submitted = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === "/api/store/customer/returns" &&
          response.request().method() === "POST",
      );
      await returns.getByRole("button", { name: "ثبت درخواست مرجوعی" }).click();
      expect((await submitted).status()).toBe(201);
      await expect(page).toHaveURL(/\/store\/account\/returns$/);
      const request = page.getByRole("listitem").filter({ hasText: reason });
      await expect(
        request.getByText("در انتظار بررسی", { exact: true }),
      ).toBeVisible();

      await request.getByLabel(/افزودن مدرک/).setInputFiles({
        name: "return-evidence.jpg",
        mimeType: "image/jpeg",
        buffer: await readFile(
          resolve(__dirname, "../scripts/fixtures/return-evidence.jpg"),
        ),
      });
      await request
        .getByRole("button", { name: "افزودن مدرک", exact: true })
        .click();
      const attachment = request
        .getByRole("list", { name: "مدارک مرجوعی" })
        .getByRole("link");
      await expect(attachment).toBeVisible();
      const href = await attachment.getAttribute("href");
      expect((await page.request.get(href!)).ok()).toBe(true);
      await page.reload();
      await expect(attachment).toBeVisible();
      await page.goto(deliveredOrder);
      await expect(
        page
          .getByRole("region", { name: "درخواست‌های مرجوعی" })
          .locator("summary")
          .filter({ hasText: /فلاسک/ }),
      ).toHaveCount(0);
    });
  }

  await test.step("submits a keyboard-selected review rating on a narrow screen", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/store/product/ugreen-usbc-cable/review");
    const star = page.getByRole("radio", { name: "۴ از ۵" });
    await star.focus();
    await page.keyboard.press("Space");
    await expect(star).toBeChecked();
    await page.getByLabel("عنوان", { exact: true }).fill("کابل برای سفر");
    await page
      .getByLabel("متن دیدگاه", { exact: true })
      .fill("طول دو متر برای میز کار مناسب است.");
    await page.getByLabel("نکات مثبت").fill("روکش محکم");
    await page.getByLabel("نکات منفی").fill("حجم بیشتر در کیف کوچک");
    const display = page.getByRole("checkbox", {
      name: /کنار دیدگاه نمایش داده شود/,
    });
    await expect(display).not.toBeChecked();
    await display.check();
    const request = page.waitForRequest(
      (req) =>
        new URL(req.url()).pathname === "/api/store/reviews" &&
        req.method() === "POST",
    );
    await page.getByRole("button", { name: "ارسال دیدگاه" }).click();
    expect((await request).postDataJSON()).toMatchObject({
      rating: 4,
      showName: true,
      pros: "روکش محکم",
      cons: "حجم بیشتر در کیف کوچک",
    });
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "قبلاً برای این محصول دیدگاه ثبت کرده‌اید." }),
    ).toBeVisible();
  });
  await test.step("views the owner's pending image and submits review media", async () => {
    const publicPhoto =
      "/api/store/reviews/media/764e1eb0-ad49-4a87-8f92-ea0000000001";
    const pendingPhoto =
      "/api/store/reviews/media/764e1eb0-ad49-4a87-8f92-ea0000000003";
    await page.goto("/store/account/reviews");
    await expect(
      page.getByRole("img", { name: "تصویر ۱ دیدگاه" }),
    ).toHaveAttribute("src", pendingPhoto);
    expect((await page.request.get(pendingPhoto)).status()).toBe(200);

    await page.goto("/store/product/ugreen-usbc-cable/review");
    await page.getByRole("radio", { name: "۴ از ۵" }).focus();
    await page.keyboard.press("Space");
    await page.getByLabel("عنوان", { exact: true }).fill("کابل برای سفر");
    await page
      .getByLabel("متن دیدگاه", { exact: true })
      .fill("کابل برای استفاده روی میز مناسب است.");
    const fixture = await page.request.get(publicPhoto);
    await page.getByLabel("افزودن تصویر یا ویدیو").setInputFiles({
      name: "review.webp",
      mimeType: "image/webp",
      buffer: await fixture.body(),
    });
    const submitted = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/store/reviews" &&
        response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "ارسال دیدگاه" }).click();
    const response = await submitted;
    expect(response.request().headers()["content-type"]).toMatch(
      /^multipart\/form-data/,
    );
    expect(response.status()).toBe(409);
  });
  if (runStoreMutations) {
    await test.step("confirms clear-all and shows an actionable empty wishlist", async () => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/store/account/wishlist");
      const confirm = page.getByRole("button", { name: "تأیید حذف همه" });
      await expect(confirm).toBeHidden();
      await page.locator("summary").filter({ hasText: "حذف همه" }).click();
      await expect(confirm).toBeVisible();
      await confirm.click();
      await expect(
        page.getByText("هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید."),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "مشاهده محصولات", exact: true }),
      ).toHaveAttribute("href", "/store/products");
      await page.reload();
      await expect(
        page.getByText("هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید."),
      ).toBeVisible();
    });
  }

  await test.step("logs out and closes the private account routes", async () => {
    await page.goto("/store/account/profile");
    await page.getByRole("button", { name: "خروج از حساب" }).click();
    await expect(
      page.getByRole("heading", { name: "ورود یا ثبت‌نام" }),
    ).toBeVisible();
    await page.goto("/store/account/wallet");
    await expect(page).toHaveURL(/returnTo=/);
    await expect(
      page.getByRole("heading", { name: "ورود یا ثبت‌نام" }),
    ).toBeVisible();
  });
});
