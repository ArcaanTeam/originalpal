import { asc, desc, eq, sql } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  productVariants,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export function readStoreProductVariants(productId: string) {
  return getDb()
    .select({
      id: productVariants.id,
      sku: productVariants.sku,
      optionLabel: productVariants.optionLabel,
      priceToman: productVariants.priceToman,
      available: sql<boolean>`coalesce(${stockItems.onHand} > ${stockItems.reserved}, false)`,
    })
    .from(productVariants)
    .leftJoin(stockItems, eq(stockItems.variantId, productVariants.id))
    .where(eq(productVariants.productId, productId))
    .orderBy(desc(productVariants.isDefault), asc(productVariants.sku));
}
