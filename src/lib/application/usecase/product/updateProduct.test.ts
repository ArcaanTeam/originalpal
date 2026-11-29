import { describe, expect, it, vi } from "vitest";
import { conflict } from "@/lib/application/errors";
import type { ProductRepository } from "@/lib/application/port/product";
import { createProduct } from "@/lib/domain/entity/product";
import { updateProductUseCase } from "./updateProduct";

const date = new Date("2026-01-01T00:00:00.000Z");
const original = createProduct({
  id: "product-1",
  sku: "ONE",
  slug: "one",
  name: "One",
  description: "",
  priceToman: 100,
  createdAt: date,
});
const command = {
  id: original.id,
  expectedUpdatedAt: date,
  sku: "one",
  slug: "one",
  name: "Updated",
  description: "",
  priceToman: 200,
  status: "Published" as const,
};

function setup() {
  const update = vi
    .fn<ProductRepository["update"]>()
    .mockImplementation(async (product) => product);
  const productRepository: ProductRepository = {
    findById: vi.fn().mockResolvedValue(original),
    findBySku: vi.fn().mockResolvedValue(original),
    findBySlug: vi.fn().mockResolvedValue(original),
    listAll: vi.fn(),
    listPublished: vi.fn(),
    save: vi.fn(),
    deleteById: vi.fn(),
    update,
  };
  return {
    execute: updateProductUseCase({ productRepository, now: () => date }),
    update,
    productRepository,
  };
}

describe("updateProduct", () => {
  it("publishes a product while preserving identity and advancing its version even within one millisecond", async () => {
    const { execute, update } = setup();
    const result = await execute(command);
    expect(result).toMatchObject({
      id: original.id,
      sku: "ONE",
      name: "Updated",
      createdAt: date,
      updatedAt: new Date(date.getTime() + 1),
      status: "Published",
      priceToman: 200,
    });
    expect(update).toHaveBeenCalledWith(result, date);
  });

  it("preserves an omitted image and removes it when the editor sends null", async () => {
    const { execute, productRepository } = setup();
    const image = {
      url: "https://cdn.example.com/phone.webp",
      alt: "Rear view",
    };
    vi.mocked(productRepository.findById).mockResolvedValue({
      ...original,
      image,
    });
    expect((await execute(command)).image).toEqual(image);
    expect((await execute({ ...command, image: null })).image).toBeUndefined();
  });

  it("rejects an old editor version before writing", async () => {
    const { execute, update } = setup();
    await expect(
      execute({ ...command, expectedUpdatedAt: new Date(0) }),
    ).rejects.toMatchObject({ reasonCode: "product_changed" });
    expect(update).not.toHaveBeenCalled();
  });

  it("rejects changes when another update wins the race", async () => {
    const { execute, update } = setup();
    update.mockResolvedValue(null);
    await expect(execute(command)).rejects.toMatchObject({
      reasonCode: "product_changed",
    });
  });

  it("rejects a slug owned by another product", async () => {
    const { execute, update } = setup();
    update.mockRejectedValue(
      conflict("product_slug_taken", "product slug already exists"),
    );
    await expect(execute(command)).rejects.toMatchObject({
      reasonCode: "product_slug_taken",
    });
  });
});
