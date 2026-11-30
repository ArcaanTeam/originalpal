import { and, asc, eq } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  relatedProducts,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { productRecordToDomain } from "./mapper";

export async function readRelatedProducts(productId: string) {
  const rows = await getDb()
    .select({ product: products })
    .from(relatedProducts)
    .innerJoin(products, eq(relatedProducts.relatedProductId, products.id))
    .where(
      and(
        eq(relatedProducts.productId, productId),
        eq(products.status, "Published"),
      ),
    )
    .orderBy(
      asc(relatedProducts.position),
      asc(relatedProducts.relatedProductId),
    )
    .limit(4);
  return rows.map(({ product }) => productRecordToDomain(product));
}
