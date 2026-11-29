import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { expirePendingOrderUseCase } from "@/lib/application/usecase/order/expirePendingOrder";
import { placePendingOrderUseCase } from "@/lib/application/usecase/order/placePendingOrder";
import { createProduct } from "@/lib/domain/entity/product";
import { DrizzleCartRepository } from "@/lib/infrastructure/persistence/cart/drizzleCartRepository";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  carts,
  coupons,
  couponRedemptions,
  orderLines,
  orders,
  productDiscounts,
  products,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleOrderRepository } from "./drizzleOrderRepository";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "checkout stock reservations",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("allows only one checkout to claim the final coupon redemption", async () => {
      const now = new Date();
      const productId = randomUUID();
      const couponId = randomUUID();
      const code = `TEST-${couponId.toUpperCase()}`;
      const cartIds = [randomUUID(), randomUUID()];
      const orderIds = [randomUUID(), randomUUID()];
      const place = placePendingOrderUseCase(
        (op) => db.transaction((tx) => op(new DrizzleOrderRepository(tx))),
        () => now,
      );
      try {
        await db.transaction(async (tx) => {
          await tx.insert(products).values(
            createProduct({
              id: productId,
              sku: productId,
              slug: productId,
              name: "Coupon fixture",
              description: "",
              priceToman: 100,
              status: "Published",
              createdAt: now,
            }),
          );
          await tx
            .insert(stockItems)
            .values({ variantId: productId, onHand: 2 });
          await tx.insert(coupons).values({
            id: couponId,
            code,
            label: "Test",
            applyMode: "code",
            type: "fixed",
            value: 100,
            totalLimit: 1,
            active: true,
          });
          const repo = new DrizzleCartRepository(tx);
          for (const id of cartIds) {
            await repo.create(id, new Date(now.getTime() + 600_000));
            await repo.setQuantity(id, productId, 1);
          }
        });
        const attempts = await Promise.allSettled(
          cartIds.map((cartId, index) =>
            place({
              id: orderIds[index],
              cartId,
              couponCode: code,
              expectedItemsTotalToman: "100",
              expectedPayableToman: "0",
              address: {
                recipient: "Fixture",
                mobile: "09000000000",
                province: "Tehran",
                city: "Tehran",
                addressLine: "Fixture",
                postalCode: "0000000000",
              },
              shipping: {
                method: "standard",
                label: "Standard",
                priceToman: "0",
              },
            }),
          ),
        );
        expect(
          attempts.find(({ status }) => status === "fulfilled"),
        ).toMatchObject({ value: { status: "paid", payableToman: "0" } });
        expect(
          attempts.find(({ status }) => status === "rejected"),
        ).toMatchObject({
          reason: { reasonCode: "checkout_coupon_unavailable" },
        });
        expect(
          await db
            .select()
            .from(couponRedemptions)
            .where(eq(couponRedemptions.couponId, couponId)),
        ).toHaveLength(1);
      } finally {
        await db.transaction(async (tx) => {
          await tx
            .delete(couponRedemptions)
            .where(eq(couponRedemptions.couponId, couponId));
          await tx
            .delete(orderLines)
            .where(inArray(orderLines.orderId, orderIds));
          await tx.delete(orders).where(inArray(orders.id, orderIds));
          await tx.delete(carts).where(inArray(carts.id, cartIds));
          await tx
            .delete(stockItems)
            .where(eq(stockItems.variantId, productId));
          await tx.delete(products).where(eq(products.id, productId));
          await tx.delete(coupons).where(eq(coupons.id, couponId));
        });
      }
    });

    it("only lets one of two concurrent carts reserve the last unit, then fulfills a free order exactly once after release", async () => {
      let now = new Date();
      const id = randomUUID();
      const cartIds = [randomUUID(), randomUUID()];
      const orderIds = [randomUUID(), randomUUID()];
      const product = createProduct({
        id,
        sku: id,
        slug: id,
        name: "Checkout fixture",
        description: "",
        priceToman: 100,
        status: "Published",
        createdAt: now,
      });
      const run = <T>(
        operation: (repo: DrizzleOrderRepository) => Promise<T>,
      ) => db.transaction((tx) => operation(new DrizzleOrderRepository(tx)));
      const place = placePendingOrderUseCase(run, () => now);
      const expire = expirePendingOrderUseCase(run, () => now);
      const commands = cartIds.map((cartId, index) => ({
        id: orderIds[index],
        cartId,
        expectedItemsTotalToman: "100",
        address: {
          recipient: "Buyer",
          mobile: "09123456789",
          province: "Tehran",
          city: "Tehran",
          addressLine: "Fixture",
          postalCode: "1234567890",
        },
        shipping: { method: "standard", label: "Standard", priceToman: "20" },
      }));
      try {
        await db.transaction(async (tx) => {
          await tx.insert(products).values(product);
          await tx.insert(stockItems).values({ variantId: id, onHand: 1 });
          const repository = new DrizzleCartRepository(tx);
          for (const cartId of cartIds) {
            await repository.create(
              cartId,
              new Date(now.getTime() + 60 * 60 * 1000),
            );
            await repository.setQuantity(cartId, id, 1);
          }
        });

        const outcomes = await Promise.allSettled(commands.map(place));
        const successes = outcomes.filter(
          (outcome) => outcome.status === "fulfilled",
        );
        expect(successes).toHaveLength(1);
        const [winner] = successes.map((outcome) => outcome.value);
        expect(winner.payableToman).toBe("120");
        expect(
          outcomes.find((outcome) => outcome.status === "rejected"),
        ).toMatchObject({ reason: { reasonCode: "checkout_unavailable" } });
        const submitted = commands.find((command) => command.id === winner.id)!;
        expect(await place(submitted)).toEqual(winner);

        const [held] = await db
          .select()
          .from(stockItems)
          .where(eq(stockItems.variantId, id));
        expect(held).toMatchObject({ onHand: 1, reserved: 1 });
        const [line] = await db
          .select()
          .from(orderLines)
          .where(eq(orderLines.orderId, winner.id));
        expect(line).toMatchObject({
          name: product.name,
          quantity: 1,
          priceToman: 100,
        });
        expect(await expire(winner.id)).toBe(false);
        const due = (cutoff: Date) =>
          run((repository) => repository.listDueOrderIds(cutoff, 1000));
        expect(await due(now)).not.toContain(winner.id);
        now = winner.reservationExpiresAt;
        expect(await due(now)).toContain(winner.id);
        expect(
          (await Promise.all([expire(winner.id), expire(winner.id)])).sort(),
        ).toEqual([false, true]);
        expect(await due(now)).not.toContain(winner.id);
        const [released] = await db
          .select()
          .from(stockItems)
          .where(eq(stockItems.variantId, id));
        expect(released).toMatchObject({ onHand: 1, reserved: 0 });
        expect(
          await run((repository) => repository.findOrder(winner.id)),
        ).toMatchObject({ status: "cancelled" });
        await db
          .insert(productDiscounts)
          .values({ productId: id, mode: "fixed", value: 100 });
        const remaining = commands.find((command) => command.id !== winner.id)!;
        const free = {
          ...remaining,
          expectedItemsTotalToman: "0",
          shipping: { ...remaining.shipping, priceToman: "0" },
        };
        const [placed, repeated] = await Promise.all([
          place(free),
          place(free),
        ]);
        expect(placed).toMatchObject({ status: "paid", payableToman: "0" });
        expect(repeated).toEqual(placed);
        expect(await expire(placed.id)).toBe(false);
        const [consumed] = await db
          .select()
          .from(stockItems)
          .where(eq(stockItems.variantId, id));
        expect(consumed).toMatchObject({ onHand: 0, reserved: 0 });
      } finally {
        await db.transaction(async (tx) => {
          await tx
            .delete(orderLines)
            .where(inArray(orderLines.orderId, orderIds));
          await tx.delete(orders).where(inArray(orders.id, orderIds));
          await tx.delete(carts).where(inArray(carts.id, cartIds));
          await tx.delete(stockItems).where(eq(stockItems.variantId, id));
          await tx.delete(products).where(eq(products.id, id));
        });
      }
    });
  },
);
