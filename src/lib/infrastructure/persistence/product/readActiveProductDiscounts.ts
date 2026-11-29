import { and, inArray, isNull, or, sql } from "drizzle-orm";
import "server-only";
import type { UnitDiscount } from "@/lib/domain/pricing/productDiscount";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { productDiscounts as discounts } from "@/lib/infrastructure/persistence/drizzle/schema";

export async function readActiveProductDiscounts(
  ids: string[],
): Promise<Map<string, UnitDiscount>> {
  if (!ids.length) return new Map();
  const rows = await getDb()
    .select()
    .from(discounts)
    .where(
      and(
        inArray(discounts.productId, ids),
        or(
          isNull(discounts.startsAt),
          sql`${discounts.startsAt} <= CURRENT_TIMESTAMP`,
        ),
        or(
          isNull(discounts.endsAt),
          sql`${discounts.endsAt} > CURRENT_TIMESTAMP`,
        ),
      ),
    );
  return new Map(
    rows.map(({ productId, mode, value, maxDiscountToman }) => [
      productId,
      { mode, value, maxDiscountToman },
    ]),
  );
}
