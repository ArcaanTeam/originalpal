import { and, asc, eq, gt, sql } from "drizzle-orm";
import "server-only";
import type { CartRepository } from "@/lib/application/port/cart";
import { discountedUnitPrice } from "@/lib/domain/pricing/productDiscount";
import {
  getDb,
  type DbExecutor,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  carts,
  cartLines,
  products,
  productDiscounts,
  productVariants,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";

const available = sql<number>`coalesce(${stockItems.onHand} - ${stockItems.reserved}, 0)`;

export class DrizzleCartRepository implements CartRepository {
  constructor(private readonly db: DbExecutor = getDb()) {}

  async listLines(cartId: string, now: Date) {
    const rows = await this.db
      .select({
        variantId: cartLines.variantId,
        quantity: cartLines.quantity,
        product: {
          name: products.name,
          id: products.id,
          sku: productVariants.sku,
          optionLabel: productVariants.optionLabel,
          slug: products.slug,
          priceToman: productVariants.priceToman,
        },
        discount: {
          mode: productDiscounts.mode,
          value: productDiscounts.value,
          maxDiscountToman: productDiscounts.maxDiscountToman,
          startsAt: productDiscounts.startsAt,
          endsAt: productDiscounts.endsAt,
        },
        status: products.status,
        available,
      })
      .from(cartLines)
      .innerJoin(carts, eq(carts.id, cartLines.cartId))
      .innerJoin(productVariants, eq(productVariants.id, cartLines.variantId))
      .innerJoin(products, eq(products.id, productVariants.productId))
      .leftJoin(productDiscounts, eq(productDiscounts.productId, products.id))
      .leftJoin(stockItems, eq(stockItems.variantId, productVariants.id))
      .where(and(eq(carts.id, cartId), gt(carts.expiresAt, now)))
      .orderBy(asc(cartLines.variantId));
    return rows.map(({ status, discount, ...row }) => {
      if (status !== "Published")
        return { ...row, product: null, available: 0 };
      const base = row.product.priceToman;
      const priceToman = discountedUnitPrice(base, discount ?? undefined, now);
      return priceToman === base
        ? row
        : {
            ...row,
            product: { ...row.product, priceToman, listPriceToman: base },
          };
    });
  }

  async lockActiveCart(cartId: string, now: Date) {
    const [cart] = await this.db
      .select({ id: carts.id })
      .from(carts)
      .where(and(eq(carts.id, cartId), gt(carts.expiresAt, now)))
      .for("no key update");
    return Boolean(cart);
  }

  async create(id: string, expiresAt: Date) {
    await this.db.insert(carts).values({ id, expiresAt });
  }

  async findVariant(variantId: string) {
    const [variant] = await this.db
      .select({ available })
      .from(productVariants)
      .innerJoin(products, eq(products.id, productVariants.productId))
      .leftJoin(stockItems, eq(stockItems.variantId, productVariants.id))
      .where(
        and(
          eq(productVariants.id, variantId),
          eq(products.status, "Published"),
        ),
      );
    return variant ?? null;
  }

  async setQuantity(cartId: string, variantId: string, quantity: number) {
    if (quantity === 0) {
      await this.db
        .delete(cartLines)
        .where(
          and(eq(cartLines.cartId, cartId), eq(cartLines.variantId, variantId)),
        );
      return;
    }
    await this.db
      .insert(cartLines)
      .values({ cartId, variantId, quantity })
      .onConflictDoUpdate({
        target: [cartLines.cartId, cartLines.variantId],
        set: { quantity },
      });
  }
}
