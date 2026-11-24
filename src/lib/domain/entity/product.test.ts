import { describe, expect, it } from "vitest";
import { createProduct } from "./product";

describe("createProduct", () => {
  const input = {
    id: "product-1",
    sku: "sku-1",
    slug: "phone-a55",
    name: " Galaxy A55 ",
    description: "  256 GB  ",
    priceToman: 23_890_000,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  it("normalizes catalog values and starts products as drafts", () => {
    expect(createProduct(input)).toEqual({
      ...input,
      sku: "SKU-1",
      name: "Galaxy A55",
      description: "256 GB",
      status: "Draft",
      updatedAt: input.createdAt,
    });
  });

  it("rejects invalid prices and slugs", () => {
    expect(() => createProduct({ ...input, priceToman: -1 })).toThrow("price");
    expect(() => createProduct({ ...input, slug: "Bad slug" })).toThrow("slug");
  });
});
