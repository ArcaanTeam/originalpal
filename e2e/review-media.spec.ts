import { expect, test } from "@playwright/test";

const publicPhoto =
  "/api/store/reviews/media/764e1eb0-ad49-4a87-8f92-ea0000000001";
const pendingPhoto =
  "/api/store/reviews/media/764e1eb0-ad49-4a87-8f92-ea0000000003";
test("loads published review photos and hides pending media from guests", async ({
  page,
}) => {
  await page.goto("/store/product/soundcore-q20i");
  const review = page.getByRole("listitem").filter({
    has: page.getByRole("heading", {
      name: "مناسب برای رفت‌وآمد",
      exact: true,
    }),
  });
  const image = review.getByRole("img", { name: "تصویر ۱ دیدگاه" });
  await expect(image).toHaveAttribute("src", publicPhoto);
  await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);

  const hidden = await page.request.get(pendingPhoto);
  expect(hidden.status()).toBe(404);
  expect(hidden.headers()["cache-control"]).toContain("no-store");
});
