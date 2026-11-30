import { asc, inArray } from "drizzle-orm";
import "server-only";
import type { ProductSpecification } from "@/lib/application/port/product-specification";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { productSpecifications } from "@/lib/infrastructure/persistence/drizzle/schema";

export async function readProductSpecifications(productIds: string[]) {
  const result = new Map<string, ProductSpecification[]>();
  if (!productIds.length) return result;

  const rows = await getDb()
    .select({
      productId: productSpecifications.productId,
      key: productSpecifications.key,
      label: productSpecifications.label,
      value: productSpecifications.value,
    })
    .from(productSpecifications)
    .where(inArray(productSpecifications.productId, productIds))
    .orderBy(
      asc(productSpecifications.position),
      asc(productSpecifications.key),
    );

  for (const { productId, ...specification } of rows) {
    const entries = result.get(productId) ?? [];
    entries.push(specification);
    result.set(productId, entries);
  }
  return result;
}
