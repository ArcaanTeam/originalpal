import "server-only";
import { invalidInput } from "@/lib/domain/errors";
import { isLocalProductImage } from "@/lib/domain/product/localImage";

export const PRODUCT_STATUSES = ["Draft", "Published", "Archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface ProductImage {
  url: string;
  alt: string;
}

export interface Product {
  readonly displayId?: number;
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string;
  image?: ProductImage;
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
  image?: ProductImage | null;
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

  const image = input.image ? normalizeImage(input.image) : undefined;

  return {
    id: input.id,
    sku,
    slug,
    name,
    description: input.description.trim(),
    ...(image && { image }),
    priceToman: input.priceToman,
    status: input.status ?? "Draft",
    createdAt: input.createdAt,
    updatedAt: input.createdAt,
  };
}

function normalizeImage(input: ProductImage): ProductImage {
  const alt = input.alt.trim();
  if (!alt || alt.length > 300) {
    throw invalidInput("product image alt text must have 1–300 characters");
  }

  const value = input.url.trim();
  if (isLocalProductImage(value)) return { url: value, alt };
  const url = URL.parse(value);
  if (
    !url ||
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    !/^https:\/\//i.test(value) ||
    url.href.length > 2048
  ) {
    throw invalidInput("product image must use a public HTTPS URL");
  }
  return { url: url.href, alt };
}
