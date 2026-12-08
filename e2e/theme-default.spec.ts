import { expect, test } from "@playwright/test";

test.use({ colorScheme: "dark" });

test("defaults the panel to light with a dark system preference", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(page.locator("html")).toHaveClass(/\blight\b/);
});

test("honors a saved dark theme", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("originalpal-ui-theme", "dark"),
  );
  await page.goto("/login");
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
});
