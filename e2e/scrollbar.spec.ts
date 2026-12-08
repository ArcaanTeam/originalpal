import { expect, test } from "@playwright/test";

test("keeps the document width when content starts overflowing", async ({
  page,
}) => {
  await page.goto("/login");
  const widths = await page.evaluate(() => {
    const root = document.documentElement;
    const gutter = getComputedStyle(root).scrollbarGutter;
    const before = document.body.getBoundingClientRect().width;
    const spacer = document.createElement("div");
    spacer.style.minHeight = "200vh";
    document.body.append(spacer);
    const after = document.body.getBoundingClientRect().width;
    const overflowing = root.scrollHeight > root.clientHeight;
    spacer.remove();
    return { gutter, before, after, overflowing };
  });
  expect(widths.gutter).toBe("stable");
  expect(widths.overflowing).toBe(true);
  expect(widths.after).toBe(widths.before);
});
