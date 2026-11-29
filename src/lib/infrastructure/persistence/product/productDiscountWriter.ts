import { eq } from "drizzle-orm";
import "server-only";
import type { ScheduledUnitDiscount } from "@/lib/domain/pricing/productDiscount";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { productDiscounts } from "@/lib/infrastructure/persistence/drizzle/schema";

export async function readProductDiscount(productId: string) {
  const [row] = await getDb()
    .select()
    .from(productDiscounts)
    .where(eq(productDiscounts.productId, productId));
  return row ?? null;
}

export async function saveProductDiscount(
  productId: string,
  rule: ScheduledUnitDiscount,
) {
  await getDb()
    .insert(productDiscounts)
    .values({ productId, ...rule })
    .onConflictDoUpdate({ target: productDiscounts.productId, set: rule });
}

export async function removeProductDiscount(productId: string) {
  await getDb()
    .delete(productDiscounts)
    .where(eq(productDiscounts.productId, productId));
}
