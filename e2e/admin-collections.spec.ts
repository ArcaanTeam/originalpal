import { expect, test } from "@playwright/test";

const password = process.env.PLAYWRIGHT_PREVIEW_ADMIN_PASSWORD;

test("loads admin collection tables and applies a database-backed page, sort, and filter", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop" || !password,
    "Requires the seeded reviewer stack on desktop",
  );
  test.setTimeout(150_000);
  const assert = expect.configure({ timeout: 20_000 });
  const login = await page.request.post("/api/auth/login", {
    data: { username: "admin", password },
  });
  expect(login.ok()).toBe(true);
  await page.goto("/admin/products");

  const table = page.getByRole("table", { name: "محصولات", exact: true });
  const collection = page
    .getByRole("region", { name: "محصولات", exact: true })
    .filter({ has: page.getByRole("button", { name: "بعدی" }) });
  await assert(table).toBeVisible();
  await assert(table.getByRole("row")).toHaveCount(13);
  await assert(collection.getByLabel("تعداد در صفحه")).toHaveValue("12");
  await collection.getByLabel("تعداد در صفحه").selectOption("10");
  await assert(table.getByRole("row")).toHaveCount(11);
  await table
    .getByRole("button", { name: "قیمت (تومان)", exact: true })
    .click();
  await assert(table.locator('th[aria-sort="ascending"]')).toHaveText(
    "قیمت (تومان)",
  );
  await collection.getByRole("button", { name: "بعدی" }).click();
  await assert(collection.getByRole("status")).toContainText("صفحه ۲");
  await collection
    .getByRole("combobox", { name: "وضعیت", exact: true })
    .selectOption("Draft");
  await assert(collection.getByRole("status")).toContainText("صفحه ۱");
  await assert(table.getByText("پیش‌نویس", { exact: true })).not.toHaveCount(0);

  const first = await page.request.get(
    "/api/admin/products?page=1&pageSize=2&status=Published&sort=-price_toman",
  );
  expect(first.ok()).toBe(true);
  const payload = await first.json();
  expect(payload.products).toHaveLength(2);
  expect(payload.pagination).toMatchObject({ page: 1, pageSize: 2 });
  expect(
    payload.products.every(
      (product: { status: string }) => product.status === "Published",
    ),
  ).toBe(true);
  expect(payload.products[0].price_toman).toBeGreaterThanOrEqual(
    payload.products[1].price_toman,
  );
  expect(
    (await page.request.get("/api/admin/products?sort=password")).status(),
  ).toBe(400);

  for (const route of [
    "/api/admin/orders",
    "/api/admin/returns",
    "/api/admin/support/tickets",
    "/api/admin/contact",
    "/api/admin/reviews",
  ]) {
    const response = await page.request.get(`${route}?page=1&pageSize=1`);
    expect(response.ok(), route).toBe(true);
    const result = await response.json();
    expect(result.rows.length, route).toBeLessThanOrEqual(1);
    expect(result.pagination).toMatchObject({ page: 1, pageSize: 1 });
  }
  const files = await page.request.get(
    "/api/files?pageSize=1&mime_type=text%2Fplain&q=انبارگردانی",
  );
  expect(files.ok()).toBe(true);
  const fileList = await files.json();
  expect(fileList.pagination.total).toBe(1);
  const download = await page.request.get(fileList.files[0].download_url);
  expect(download.ok()).toBe(true);
  expect(await download.text()).toContain("گزارش انبارگردانی");

  for (const route of [
    "/admin/orders",
    "/admin/returns",
    "/admin/support/tickets",
    "/admin/contact",
    "/admin/brands",
    "/admin/attributes",
    "/admin/categories",
    "/admin/inventory",
    "/admin/shipping",
    "/admin/users",
    "/admin/reviews",
    "/admin/faq",
    "/admin/coupons",
    "/files",
  ]) {
    await page.goto(route);
    await assert(page.getByRole("table").first(), route).toBeVisible();
  }
});
