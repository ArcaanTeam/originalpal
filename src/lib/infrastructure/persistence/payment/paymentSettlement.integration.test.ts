import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { applyVerifiedPaymentUseCase } from "@/lib/application/usecase/payment/applyVerifiedPayment";
import { confirmPaymentUseCase } from "@/lib/application/usecase/payment/confirmPayment";
import { startPaymentUseCase } from "@/lib/application/usecase/payment/startPayment";
import { createProduct } from "@/lib/domain/entity/product";
import { DrizzleReceiptOutbox } from "@/lib/infrastructure/notification/drizzleReceiptOutbox";
import { FakePaymentGateway } from "@/lib/infrastructure/payment/fakePaymentGateway";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  orderLines,
  orderNotificationOutbox,
  orders,
  paymentReceipts,
  products,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleOrderRepository } from "@/lib/infrastructure/persistence/order/drizzleOrderRepository";
import { DrizzlePaymentAttemptRepository } from "./drizzlePaymentAttemptRepository";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "payment settlement",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("converts inventory once and records subsequent verified charges for review", async () => {
      await expect(
        db.transaction(async (tx) => {
          const now = new Date();
          const id = randomUUID();
          const orderId = randomUUID();
          await tx.insert(products).values(
            createProduct({
              id,
              sku: id,
              slug: id,
              name: "Payment fixture",
              description: "",
              priceToman: 100,
              createdAt: now,
            }),
          );
          await tx
            .insert(stockItems)
            .values({ variantId: id, reserved: 2, onHand: 3 });
          await tx.insert(orders).values({
            id: orderId,
            cartId: randomUUID(),
            address: {
              recipient: "Fixture",
              mobile: "09123456789",
              city: "Tehran",
              province: "Tehran",
              addressLine: "Fixture",
              postalCode: "0123456789",
            },
            shipping: {
              method: "standard",
              label: "Standard",
              priceToman: "0",
            },
            itemsTotalToman: "200",
            payableToman: "200",
            reservationExpiresAt: new Date(now.getTime() + 60_000),
          });
          await tx.insert(orderLines).values({
            orderId,
            variantId: id,
            name: "Fixture",
            slug: id,
            quantity: 2,
            priceToman: 100,
          });

          const attempts = new DrizzlePaymentAttemptRepository(tx);
          const gateway = new FakePaymentGateway();
          const request = { orderId, amountToman: "200" };
          const repository = new DrizzleOrderRepository(tx);
          const start = startPaymentUseCase(
            repository,
            attempts,
            gateway,
            () => now,
          );
          const order = await repository.findOrder(orderId);
          if (!order) throw new Error("Order fixture missing");
          const { provider, authority } = await start(orderId, {
            cartId: order.cartId,
          });
          const attempt = { ...request, provider, authority };
          expect(await attempts.save({ ...attempt, amountToman: "201" })).toBe(
            false,
          );
          expect(
            await attempts.find(attempt.provider, attempt.authority),
          ).toEqual(attempt);
          expect(
            await attempts.find("different-provider", attempt.authority),
          ).toBeNull();

          const apply = applyVerifiedPaymentUseCase(
            (op) => op(repository),
            () => now,
          );
          const sandbox = {
            ...attempt,
            provider: "zarinpal-sandbox",
            authority: "sandbox-first",
          };
          expect(await attempts.save(sandbox)).toBe(true);
          expect(
            await attempts.save({ ...sandbox, authority: "sandbox-second" }),
          ).toBe(false);
          expect(
            await attempts.findReusable(sandbox.provider, orderId),
          ).toEqual({ authority: sandbox.authority });

          const checkTime = new Date(now.getTime() + 6 * 60_000);
          expect(
            await attempts.claimDue(sandbox.provider, checkTime, 5),
          ).toContain(sandbox.authority);
          expect(
            await attempts.claimDue(sandbox.provider, checkTime, 5),
          ).not.toContain(sandbox.authority);
          await attempts.markResolved(
            sandbox.provider,
            sandbox.authority,
            checkTime,
          );
          expect(
            await attempts.claimDue(
              sandbox.provider,
              new Date(checkTime.getTime() + 6 * 60_000),
              5,
            ),
          ).not.toContain(sandbox.authority);

          const confirm = confirmPaymentUseCase(attempts, gateway, apply);
          expect(await confirm(attempt.provider, authority)).toBeNull();
          gateway.approve(authority);
          expect(await confirm(attempt.provider, authority)).toBe("applied");
          expect(await confirm(attempt.provider, authority)).toBe("applied");
          const payment = {
            ...request,
            provider: attempt.provider,
            reference: authority,
          };
          expect(await apply({ ...payment, reference: randomUUID() })).toBe(
            "order_closed",
          );

          const [balance] = await tx
            .select()
            .from(stockItems)
            .where(eq(stockItems.variantId, id));
          expect(balance).toMatchObject({ onHand: 1, reserved: 0 });
          expect(await repository.findOrder(orderId)).toMatchObject({
            status: "paid",
          });
          expect(
            await tx
              .select()
              .from(paymentReceipts)
              .where(eq(paymentReceipts.orderId, orderId)),
          ).toHaveLength(2);
          const notices = await tx
            .select()
            .from(orderNotificationOutbox)
            .where(eq(orderNotificationOutbox.orderId, orderId));
          expect(notices).toMatchObject([
            { orderId, kind: "payment_receipt", createdAt: now },
          ]);
          const outbox = new DrizzleReceiptOutbox(tx);
          const deliveryTime = new Date(now.getTime() + 60_000);
          expect(await outbox.claim(deliveryTime, 10)).toContainEqual({
            orderId,
            number: (await repository.findOrder(orderId))?.number,
            mobile: "09123456789",
          });
          expect(
            (await outbox.claim(deliveryTime, 10)).some(
              (job) => job.orderId === orderId,
            ),
          ).toBe(false);
          expect(
            (await repository.findAdminOrder(orderId))?.receiptDelivery,
          ).toMatchObject({
            attempts: 1,
            deliveredAt: null,
          });
          await outbox.delivered(orderId, deliveryTime);
          expect(
            (await repository.findAdminOrder(orderId))?.receiptDelivery,
          ).toMatchObject({
            attempts: 1,
            deliveredAt: deliveryTime,
          });
          expect(
            (
              await outbox.claim(
                new Date(deliveryTime.getTime() + 6 * 60_000),
                10,
              )
            ).some((job) => job.orderId === orderId),
          ).toBe(false);
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
