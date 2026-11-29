import { describe, expect, it, vi } from "vitest";
import { ApplicationErrorCode } from "@/lib/application/errors";
import type { Product } from "@/lib/domain/entity/product";
import { createProductUseCase } from "./createProduct";

describe("createProductUseCase", () => {
  it("creates a draft product", async () => {
    const save = vi.fn(async (product: Product) => product);
    const createProduct = createProductUseCase({
      productRepository: {
        findById: vi.fn(),
        update: vi.fn(),
        findBySlug: vi.fn().mockResolvedValue(null),
        findBySku: vi.fn().mockResolvedValue(null),
        listPublished: vi.fn(),
        listAll: vi.fn(),
        save,
        deleteById: vi.fn(),
      },
      idGenerator: () => "product-1",
      now: () => new Date("2026-01-01T00:00:00.000Z"),
    });

    const result = await createProduct({
      sku: "sku-1",
      slug: "phone-a55",
      name: "Galaxy A55",
      description: "Phone",
      priceToman: 23_890_000,
    });

    expect(result).toMatchObject({ id: "product-1", status: "Draft" });
    expect(save).toHaveBeenCalledOnce();
  });

  it("rejects a duplicate slug", async () => {
    const createProduct = createProductUseCase({
      productRepository: {
        findById: vi.fn(),
        update: vi.fn(),
        findBySlug: vi.fn().mockResolvedValue({ id: "existing" }),
        findBySku: vi.fn().mockResolvedValue(null),
        listPublished: vi.fn(),
        listAll: vi.fn(),
        save: vi.fn(),
        deleteById: vi.fn(),
      },
      idGenerator: () => "product-2",
      now: () => new Date(),
    });

    await expect(
      createProduct({
        sku: "sku-2",
        slug: "phone-a55",
        name: "Other",
        description: "",
        priceToman: 1,
      }),
    ).rejects.toMatchObject({ code: ApplicationErrorCode.Conflict });
  });

  it("rejects a duplicate SKU", async () => {
    const createProduct = createProductUseCase({
      productRepository: {
        findById: vi.fn(),
        update: vi.fn(),
        findBySku: vi.fn().mockResolvedValue({ id: "existing" }),
        findBySlug: vi.fn().mockResolvedValue(null),
        listPublished: vi.fn(),
        listAll: vi.fn(),
        save: vi.fn(),
        deleteById: vi.fn(),
      },
      idGenerator: () => "product-2",
      now: () => new Date(),
    });

    await expect(
      createProduct({
        sku: "sku-1",
        slug: "phone-b55",
        name: "Other",
        description: "",
        priceToman: 1,
      }),
    ).rejects.toMatchObject({ code: ApplicationErrorCode.Conflict });
  });
});
