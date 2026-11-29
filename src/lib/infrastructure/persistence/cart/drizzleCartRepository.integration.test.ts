import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { changeGuestCartUseCase } from "@/lib/application/usecase/cart/guestCart";
import { createProduct } from "@/lib/domain/entity/product";
import {
  createDatabase,
  closeDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  carts,
  products,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleCartRepository } from "./drizzleCartRepository";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "guest cart persistence",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("keeps the cart private, quotes current prices, and hides archived data", async () => {
      await expect(
        db.transaction(async (tx) => {
          const now = new Date();
          const variantId = randomUUID();
          const cartId = randomUUID();
          const product = createProduct({
            id: variantId,
            sku: variantId,
            slug: variantId,
            status: "Published",
            description: "",
            name: "Cart fixture",
            priceToman: 100,
            createdAt: now,
          });
          await tx.insert(products).values(product);
          await tx
            .insert(stockItems)
            .values({ variantId, onHand: 5, reserved: 1 });
          const repo = new DrizzleCartRepository(tx);
          const change = changeGuestCartUseCase(
            (op) => op(repo),
            () => cartId,
            () => now,
          );

          const added = await change(undefined, { action: "add", variantId });
          expect(added).toMatchObject({
            newCartId: cartId,
            quote: { subtotalToman: "100", itemCount: 1 },
          });
          const repeated = await change(cartId, { action: "add", variantId });
          expect(repeated.quote.itemCount).toBe(1);
          expect(await repo.listLines(randomUUID(), now)).toEqual([]);

          await tx
            .update(products)
            .set({ priceToman: 175 })
            .where(eq(products.id, variantId));
          const updated = await change(cartId, {
            action: "set",
            variantId,
            quantity: 4,
          });
          expect(updated.quote.subtotalToman).toBe("700");
          await expect(
            change(cartId, { action: "set", variantId, quantity: 5 }),
          ).rejects.toMatchObject({ reasonCode: "cart_stock_unavailable" });
          await tx
            .update(products)
            .set({ name: "Private name", status: "Archived" })
            .where(eq(products.id, variantId));
          expect(await repo.listLines(cartId, now)).toEqual([
            { variantId, quantity: 4, product: null, available: 0 },
          ]);

          await tx
            .update(carts)
            .set({ expiresAt: now })
            .where(eq(carts.id, cartId));
          expect(await repo.listLines(cartId, now)).toEqual([]);
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
