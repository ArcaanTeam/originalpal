import "server-only";
import { invalidInput } from "@/lib/domain/errors";

export const PRODUCT_STATUSES = ["Draft", "Published", "Archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string;
  priceToman: number;
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string;
  priceToman: number;
  createdAt: Date;
  status?: ProductStatus;
}

export function createProduct(input: CreateProductInput): Product {
  const sku = input.sku.trim().toUpperCase();
  const slug = input.slug.trim().toLowerCase();
  const name = input.name.trim();

  if (!sku) throw invalidInput("product SKU is required");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw invalidInput(
      "product slug must contain lowercase letters, numbers, and hyphens",
    );
  }
  if (!name) throw invalidInput("product name is required");
  if (!Number.isSafeInteger(input.priceToman) || input.priceToman < 0) {
    throw invalidInput(
      "product price must be a non-negative safe integer in toman",
    );
  }
  if (input.status && !PRODUCT_STATUSES.includes(input.status)) {
    throw invalidInput("invalid product status");
  }

  return {
    id: input.id,
    sku,
    slug,
    name,
    description: input.description.trim(),
    priceToman: input.priceToman,
    status: input.status ?? "Draft",
    createdAt: input.createdAt,
    updatedAt: input.createdAt,
  };
}
