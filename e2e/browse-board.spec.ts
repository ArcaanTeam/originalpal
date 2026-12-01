import { expect, test } from "@playwright/test";

test("shows the matching count and clears filters while keeping the search and sort", async ({
  page,
}, testInfo) => {
  await page.goto("/store/search?q=Soundcore&stock=1&sort=price-asc");
  await expect(page.getByText(/^۱ کالا/)).toBeVisible();
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "فیلترها" }).click();
  }
  await page.getByRole("link", { name: "حذف فیلترها", exact: true }).click();
  await expect(page).toHaveURL((url) => !url.searchParams.has("stock"));
  const url = new URL(page.url());
  expect(url.searchParams.get("q")).toBe("Soundcore");
  expect(url.searchParams.get("sort")).toBe("price-asc");
  expect(url.searchParams.has("stock")).toBe(false);
  await expect(page.getByRole("heading", { name: /Q20i/ })).toBeVisible();
});
