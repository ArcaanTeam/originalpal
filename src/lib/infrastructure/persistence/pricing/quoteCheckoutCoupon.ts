import { and, asc, eq, gt, inArray, isNull, lte, or, sql } from "drizzle-orm";
import "server-only";
import type { CheckoutCouponInput } from "@/lib/application/port/coupon";
import { selectCoupon } from "@/lib/domain/pricing/coupon";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  categories,
  categoryProducts,
  couponCategories,
  couponProducts,
  couponRedemptions,
  coupons,
  orders,
  productVariants,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export async function quoteCheckoutCoupon(
  db: DbExecutor,
  input: CheckoutCouponInput,
  lock: boolean,
) {
  const code = input.code?.trim().toUpperCase();
  const candidates = db
    .select()
    .from(coupons)
    .where(
      and(
        code ? eq(coupons.code, code) : isNull(coupons.code),
        eq(coupons.active, true),
        or(isNull(coupons.startsAt), lte(coupons.startsAt, input.now)),
        or(isNull(coupons.endsAt), gt(coupons.endsAt, input.now)),
      ),
    )
    .orderBy(asc(coupons.id));
  const rules = await (lock ? candidates.for("update") : candidates);
  if (!rules.length) return null;

  const ids = rules.map(({ id }) => id);
  const productScopes = await db
    .select()
    .from(couponProducts)
    .where(inArray(couponProducts.couponId, ids));
  const categoryScopes = await db
    .select()
    .from(couponCategories)
    .where(inArray(couponCategories.couponId, ids));
  const counts = await db
    .select({
      couponId: couponRedemptions.couponId,
      total: sql<number>`count(*)`.mapWith(Number),
      customer: input.customerId
        ? sql<number>`count(*) filter (where ${couponRedemptions.customerId} = ${input.customerId})`.mapWith(
            Number,
          )
        : sql<number>`0`,
    })
    .from(couponRedemptions)
    .innerJoin(orders, eq(orders.id, couponRedemptions.orderId))
    .where(
      and(
        inArray(couponRedemptions.couponId, ids),
        or(
          inArray(orders.status, [
            "paid",
            "processing",
            "shipped",
            "delivered",
          ]),
          and(
            eq(orders.status, "pending_payment"),
            gt(orders.reservationExpiresAt, input.now),
          ),
        ),
      ),
    )
    .groupBy(couponRedemptions.couponId);
  const usage = new Map(counts.map((count) => [count.couponId, count]));
  const eligible = rules.filter((rule) => {
    const count = usage.get(rule.id);
    return (
      (rule.totalLimit === null || (count?.total ?? 0) < rule.totalLimit) &&
      (rule.customerLimit === null ||
        (input.customerId && (count?.customer ?? 0) < rule.customerLimit))
    );
  });
  if (!eligible.length) return null;

  const assignments = await db
    .select({
      variantId: productVariants.id,
      productId: productVariants.productId,
      categoryPath: categories.path,
    })
    .from(productVariants)
    .leftJoin(
      categoryProducts,
      eq(categoryProducts.productId, productVariants.productId),
    )
    .leftJoin(categories, eq(categories.id, categoryProducts.categoryId))
    .where(
      inArray(
        productVariants.id,
        input.lines.map(({ variantId }) => variantId),
      ),
    );
  const lines = input.lines.flatMap((line) => {
    const matches = assignments.filter(
      ({ variantId }) => variantId === line.variantId,
    );
    if (!matches.length) return [];
    return [
      {
        ...line,
        productId: matches[0].productId,
        categoryIds: matches.flatMap(
          ({ categoryPath }) => categoryPath?.split("/") ?? [],
        ),
      },
    ];
  });

  return selectCoupon(
    eligible.map((rule) => ({
      ...rule,
      productIds: productScopes
        .filter(({ couponId }) => couponId === rule.id)
        .map(({ productId }) => productId),
      categoryIds: categoryScopes
        .filter(({ couponId }) => couponId === rule.id)
        .map(({ categoryId }) => categoryId),
    })),
    code,
    lines,
    input.shippingToman,
    input.now,
  );
}
