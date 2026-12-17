import { expect, it } from "vitest";
import { storeMetadata } from "./storeMetadata";

it("shares the canonical public URL and Persian description without inventing a host", () => {
  const details = { title: "فروشگاه", description: "خرید آنلاین" };
  const url = "https://shop.example/store/products";
  expect(
    storeMetadata("https://shop.example", "/store/products", details),
  ).toMatchObject({
    ...details,
    alternates: { canonical: url },
    openGraph: { ...details, url, locale: "fa_IR" },
  });
  expect(
    storeMetadata(undefined, "/store", details).alternates,
  ).toBeUndefined();
});
