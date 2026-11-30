import { expect, it } from "vitest";
import { buildStoreSitemap } from "./storeSitemap";

it("includes canonical published paths and omits unpublished catalog entries", () => {
  const modified = new Date("2026-01-01");
  const sitemap = buildStoreSitemap(
    "https://shop.example",
    [
      { slug: "published", status: "Published", updatedAt: modified },
      { slug: "draft", status: "Draft", updatedAt: modified },
      { slug: "archived", status: "Archived", updatedAt: modified },
    ],
    [{ slug: "headphones" }],
    new Set(),
    [{ slug: "buying-guide", publishAt: modified }],
    [{ slug: "shipping", updatedAt: modified }],
  );
  expect(sitemap.map(({ url }) => url)).toEqual([
    "https://shop.example/store",
    "https://shop.example/store/products",
    "https://shop.example/store/categories",
    "https://shop.example/store/faq",
    "https://shop.example/store/magazine",
    "https://shop.example/store/category/headphones",
    "https://shop.example/store/magazine/buying-guide",
    "https://shop.example/store/pages/shipping",
    "https://shop.example/store/product/published",
  ]);
  expect(sitemap.at(-1)?.lastModified).toBe(modified);
});

it("omits explicitly unindexed products", () => {
  const sitemap = buildStoreSitemap(
    "https://shop.example",
    [{ slug: "private-search", status: "Published", updatedAt: new Date() }],
    [],
    new Set(["private-search"]),
  );
  expect(sitemap.some(({ url }) => url.endsWith("private-search"))).toBe(false);
});
