import "server-only";
import type { Product } from "@/lib/domain/entity/product";
import { PRODUCT_STATUSES } from "@/lib/domain/entity/product";
import type { ProductRow } from "@/lib/infrastructure/persistence/drizzle/schema";

export function productRecordToDomain(
  record: Omit<ProductRow, "catalogUpdatedAt">,
): Product {
  if (!PRODUCT_STATUSES.includes(record.status)) {
    throw new Error(`unsupported product status: ${record.status}`);
  }
  const { imageUrl, imageAlt } = record;
  return {
    id: record.id,
    displayId: record.displayId,
    sku: record.sku,
    slug: record.slug,
    name: record.name,
    description: record.description,
    priceToman: record.priceToman,
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    ...(imageUrl !== null &&
      imageAlt !== null && { image: { url: imageUrl, alt: imageAlt } }),
  };
}

export function productToRecord(
  product: Product,
): Omit<ProductRow, "catalogUpdatedAt" | "displayId"> {
  return {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    description: product.description,
    imageUrl: product.image?.url ?? null,
    imageAlt: product.image?.alt ?? null,
    priceToman: product.priceToman,
    status: product.status,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}
