import { randomUUID } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import "server-only";
import { GUEST_CART_TTL_SECONDS } from "@/lib/application/usecase/cart/guestCart";
import { mergeCartLines } from "@/lib/domain/cart/merge";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  cartLines,
  carts,
  customers,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleCartRepository } from "./drizzleCartRepository";

export async function resolveCustomerCart(
  customerId?: string,
  guestCartId?: string,
): Promise<string | undefined> {
  if (!customerId) {
    if (!guestCartId) return undefined;
    const [guest] = await getDb()
      .select({ id: carts.id })
      .from(carts)
      .where(and(eq(carts.id, guestCartId), isNull(carts.customerId)));
    return guest?.id;
  }

  return getDb().transaction(async (tx) => {
    const [customer] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customerId))
      .for("no key update");
    if (!customer) return undefined;

    const now = new Date();
    const expiresAt = new Date(now.getTime() + GUEST_CART_TTL_SECONDS * 1000);
    const [existing] = await tx
      .select({ id: carts.id, expiresAt: carts.expiresAt })
      .from(carts)
      .where(eq(carts.customerId, customerId))
      .for("no key update");
    const id = existing?.id ?? randomUUID();
    if (!existing) await tx.insert(carts).values({ id, customerId, expiresAt });
    else if (existing.expiresAt <= now)
      await tx.update(carts).set({ expiresAt }).where(eq(carts.id, id));

    if (guestCartId) {
      const [guest] = await tx
        .select({ id: carts.id })
        .from(carts)
        .where(
          and(
            eq(carts.id, guestCartId),
            isNull(carts.customerId),
            gt(carts.expiresAt, now),
          ),
        )
        .for("no key update");
      if (guest) {
        const repo = new DrizzleCartRepository(tx);
        const source = await repo.listLines(guest.id, now);
        if (source.length) {
          const destination = await repo.listLines(id, now);
          for (const { variantId, quantity } of mergeCartLines(
            destination,
            source,
          )) {
            await repo.setQuantity(id, variantId, quantity);
          }
          await tx.delete(cartLines).where(eq(cartLines.cartId, guest.id));
        }
      }
    }
    return id;
  });
}
