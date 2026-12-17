import { describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/domain/entity/product";
import {
  createProductHandler,
  getAdminProductHandler,
  updateProductHandler,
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
    const response = await listStoreProductsHandler(
      { listProducts, listPage: vi.fn(), getCategory: vi.fn() },
      new Request("http://localhost/api/store/products"),
    );

    expect(response.status).toBe(200);
    expect(listProducts).toHaveBeenCalledWith({ includeDrafts: false });
    expect(await response.json()).toMatchObject({
      products: [{ slug: "phone-a55", price_toman: 23_890_000 }],
    });
  });

  it("uses the shared filtered query while preserving the public price contract", async () => {
    const listProducts = vi.fn();
    const getCategory = vi.fn().mockResolvedValue({ path: "root/charging" });
    const listPage = vi.fn().mockResolvedValue({
      items: [{ product, priceToman: 21_000_000, available: true }],
      page: 2,
      pageCount: 3,
    });
    const request = new Request(
      "http://localhost/api/store/products?q=Galaxy&brand=samsung&stock=1&sort=price-asc&category=charging&page=2",
    );
    const response = await listStoreProductsHandler(
      { listProducts, listPage, getCategory },
      request,
    );
    expect(response.status).toBe(200);
    expect(listProducts).not.toHaveBeenCalled();
    expect(getCategory).toHaveBeenCalledWith("charging");
    expect(listPage).toHaveBeenCalledWith(
      expect.objectContaining({
        categoryPath: "root/charging",
        term: "Galaxy",
        brands: ["samsung"],
        stockOnly: true,
        sort: "price-asc",
        page: 2,
        pageSize: 12,
      }),
    );
    expect(await response.json()).toMatchObject({
      products: [
        {
          slug: "phone-a55",
          price_toman: 23_890_000,
          effective_price_toman: 21_000_000,
          available: true,
        },
      ],
      pagination: { page: 2, page_count: 3, page_size: 12 },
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

describe("admin product detail", () => {
  const id = "f1057750-8083-4965-a195-615af494b295";
  const body = {
    sku: "SKU-1",
    slug: "phone-a55",
    name: "Galaxy A55",
    description: "Phone",
    price_toman: 23890000,
    status: "Published",
    expected_updated_at: "2026-01-01T00:00:00.000Z",
  };

  function request(payload: unknown) {
    return new Request("http://localhost", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }

  it("blocks members from reading drafts", async () => {
    const getAdminProduct = vi.fn();
    const response = await getAdminProductHandler(
      { getAdminProduct },
      { ...admin, role: "Member" },
      id,
    );
    expect(response.status).toBe(403);
    expect(getAdminProduct).not.toHaveBeenCalled();
  });

  it("passes full product data and the expected version into the application", async () => {
    const updateProduct = vi.fn().mockResolvedValue(product);
    const response = await updateProductHandler(
      { updateProduct },
      admin,
      id,
      request(body),
    );
    expect(response.status).toBe(200);
    expect(updateProduct).toHaveBeenCalledWith({
      id,
      sku: body.sku,
      slug: body.slug,
      name: body.name,
      description: body.description,
      priceToman: body.price_toman,
      status: body.status,
      expectedUpdatedAt: product.updatedAt,
    });
  });

  it("rejects writes without a valid version", async () => {
    const updateProduct = vi.fn();
    const response = await updateProductHandler(
      { updateProduct },
      admin,
      id,
      request({ ...body, expected_updated_at: undefined }),
    );
    expect(response.status).toBe(400);
    expect(updateProduct).not.toHaveBeenCalled();
  });
});

it("returns the stable product number alongside the internal identifier for staff", async () => {
  const response = await listAdminProductsHandler(
    { listProducts: async () => [{ ...product, displayId: 112 }] },
    admin,
  );
  expect(await response.json()).toMatchObject({
    products: [{ id: product.id, display_id: 112 }],
  });
});
