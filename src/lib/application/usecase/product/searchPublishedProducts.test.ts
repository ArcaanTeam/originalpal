import { describe, expect, it, vi } from "vitest";
import { createProduct } from "@/lib/domain/entity/product";
import { searchPublishedProductsUseCase } from "./searchPublishedProducts";

const product = createProduct({
  id: "product-1",
  sku: "AB-256",
  slug: "phone",
  name: "گوشی كاربردی",
  description: "حافظه ۲۵۶ گیگ",
  priceToman: 100,
  createdAt: new Date(0),
});

describe("search published products", () => {
  it("matches Persian and Arabic letter forms, digits, and SKU case", async () => {
    const listPublished = vi.fn().mockResolvedValue([product]);
    const search = searchPublishedProductsUseCase({ listPublished });
    expect(await search(" کاربردي 256 ab-256 ")).toEqual([product]);
    expect(await search("کاربردی ۱۲۸")).toEqual([]);
  });
});

it("limits the home query in storage but filters before limiting search results", async () => {
  const listPublished = vi
    .fn()
    .mockResolvedValue([product, { ...product, id: "newer", sku: "other" }]);
  const search = searchPublishedProductsUseCase({ listPublished });
  await search("", 8);
  expect(listPublished).toHaveBeenCalledWith(8);
  expect(await search("ab-256", 1)).toEqual([product]);
  expect(listPublished).toHaveBeenLastCalledWith();
});
