import { and, desc, eq, lt } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  wishlistItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export function listWishlist(customerId: string, before?: string) {
  return getDb()
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      priceToman: products.priceToman,
      imageUrl: products.imageUrl,
      imageAlt: products.imageAlt,
    })
    .from(wishlistItems)
    .innerJoin(products, eq(products.id, wishlistItems.productId))
    .where(
      and(
        eq(wishlistItems.customerId, customerId),
        eq(products.status, "Published"),
        before ? lt(wishlistItems.productId, before) : undefined,
      ),
    )
    .orderBy(desc(wishlistItems.productId))
    .limit(25);
}

export async function hasWishlistItem(customerId: string, productId: string) {
  const [item] = await getDb()
    .select({ productId: wishlistItems.productId })
    .from(wishlistItems)
    .where(
      and(
        eq(wishlistItems.customerId, customerId),
        eq(wishlistItems.productId, productId),
      ),
    );
  return Boolean(item);
}

export function addWishlistItem(customerId: string, productId: string) {
  return getDb().transaction(async (tx) => {
    const [product] = await tx
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.id, productId), eq(products.status, "Published")))
      .for("share");
    if (!product) return false;
    await tx
      .insert(wishlistItems)
      .values({ customerId, productId })
      .onConflictDoNothing();
    return true;
  });
}

export async function removeWishlistItem(
  customerId: string,
  productId: string,
) {
  await getDb()
    .delete(wishlistItems)
    .where(
      and(
        eq(wishlistItems.customerId, customerId),
        eq(wishlistItems.productId, productId),
      ),
    );
}

export async function removeAllWishlistItems(customerId: string) {
  await getDb()
    .delete(wishlistItems)
    .where(eq(wishlistItems.customerId, customerId));
}
