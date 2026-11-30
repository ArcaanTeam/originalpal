import { expect, test } from "@playwright/test";

test("mobile home offers seeded category shortcuts before the promotion", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile home category strip");
  await page.goto("/store");
  const navigation = page.getByRole("navigation", { name: "دسته‌بندی‌ها" });
  const headphones = navigation.getByRole("link", { name: "هدفون و هندزفری" });
  await expect(headphones).toBeVisible();
  expect(
    await navigation.evaluate((nav) =>
      Boolean(
        nav.compareDocumentPosition(document.querySelector("main h1")!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ),
  ).toBe(true);
  await headphones.click();
  await expect(page).toHaveURL(/\/store\/category\/headphones$/);
  await expect(
    page.getByRole("heading", { name: "هدفون و هندزفری", level: 1 }),
  ).toBeVisible();
});
