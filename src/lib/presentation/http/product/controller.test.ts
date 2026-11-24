import { describe, expect, it, vi } from "vitest";
import { Permission } from "@/lib/domain/auth/permission";
import type { Product } from "@/lib/domain/entity/product";
import {
  createProductHandler,
  listAdminProductsHandler,
  listStoreProductsHandler,
} from "./controller";

const product: Product = {
  id: "product-1",
  sku: "SKU-1",
  slug: "phone-a55",
  name: "Galaxy A55",
  description: "Phone",
  priceToman: 23_890_000,
  status: "Published",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const admin = {
  sub: "admin-1",
  username: "admin",
  sid: "session-1",
  role: "Admin" as const,
  expiresAt: new Date("2026-01-01T00:15:00.000Z"),
};

describe("product controller", () => {
  it("returns only published products to store visitors", async () => {
    const listProducts = vi.fn().mockResolvedValue([product]);
    const response = await listStoreProductsHandler({ listProducts });

    expect(response.status).toBe(200);
    expect(listProducts).toHaveBeenCalledWith({ includeDrafts: false });
    expect(await response.json()).toMatchObject({
      products: [{ slug: "phone-a55", price_toman: 23_890_000 }],
    });
  });

  it("requires products management permission for admin listing", async () => {
    const listProducts = vi.fn().mockResolvedValue([product]);
    const response = await listAdminProductsHandler(
      { listProducts },
      { ...admin, role: "Member" },
    );

    expect(response.status).toBe(403);
    expect(listProducts).not.toHaveBeenCalled();
  });

  it("creates a product for an authorized admin", async () => {
    const createProduct = vi.fn().mockResolvedValue(product);
    const response = await createProductHandler(
      { createProduct },
      admin,
      new Request("http://localhost/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: product.sku,
          slug: product.slug,
          name: product.name,
          description: product.description,
          price_toman: product.priceToman,
        }),
      }),
    );

    expect(response.status).toBe(201);
    expect(createProduct).toHaveBeenCalledWith({
      sku: product.sku,
      slug: product.slug,
      name: product.name,
      description: product.description,
      priceToman: product.priceToman,
      status: "Draft",
    });
  });
});
