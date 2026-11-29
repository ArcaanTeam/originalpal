import { asc, desc, eq } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  categories,
  couponCategories,
  couponProducts,
  coupons,
  products,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export async function readCouponEditor() {
  const db = getDb();
  const [
    rules,
    productScopes,
    categoryScopes,
    productOptions,
    categoryOptions,
  ] = await Promise.all([
    db
      .select()
      .from(coupons)
      .orderBy(desc(coupons.createdAt), desc(coupons.id)),
    db.select().from(couponProducts),
    db.select().from(couponCategories),
    db
      .select({ id: products.id, name: products.name })
      .from(products)
      .orderBy(asc(products.name)),
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.path)),
  ]);
  return {
    rules: rules.map((rule) => ({
      ...rule,
      productIds: productScopes
        .filter((scope) => scope.couponId === rule.id)
        .map((scope) => scope.productId),
      categoryIds: categoryScopes
        .filter((scope) => scope.couponId === rule.id)
        .map((scope) => scope.categoryId),
    })),
    productOptions,
    categoryOptions,
  };
}

type CouponWrite = Omit<typeof coupons.$inferInsert, "id" | "createdAt"> & {
  productIds: string[];
  categoryIds: string[];
};

export function saveCoupon(id: string | null, input: CouponWrite) {
  const { productIds, categoryIds, ...terms } = input;
  return getDb().transaction(async (tx) => {
    const [coupon] = id
      ? await tx
          .update(coupons)
          .set(terms)
          .where(eq(coupons.id, id))
          .returning({ id: coupons.id })
      : await tx.insert(coupons).values(terms).returning({ id: coupons.id });
    if (!coupon) return false;
    await tx
      .delete(couponProducts)
      .where(eq(couponProducts.couponId, coupon.id));
    await tx
      .delete(couponCategories)
      .where(eq(couponCategories.couponId, coupon.id));
    if (productIds.length)
      await tx
        .insert(couponProducts)
        .values(
          productIds.map((productId) => ({ couponId: coupon.id, productId })),
        );
    if (categoryIds.length)
      await tx.insert(couponCategories).values(
        categoryIds.map((categoryId) => ({
          couponId: coupon.id,
          categoryId,
        })),
      );
    return true;
  });
}
