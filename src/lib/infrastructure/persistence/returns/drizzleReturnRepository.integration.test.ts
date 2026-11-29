import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { requestReturnUseCase } from "@/lib/application/usecase/returns/requestReturn";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  customers,
  orderLines,
  orders,
  products,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleReturnRepository } from "./drizzleReturnRepository";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "return requests",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("checks ownership and rejects duplicate requests", async () => {
      await expect(
        db.transaction(async (tx) => {
          const productId = randomUUID();
          const orderId = randomUUID();
          const customerId = randomUUID();
          const now = new Date();
          await tx
            .insert(customers)
            .values({ id: customerId, mobile: "09000000000" });
          await tx.insert(products).values({
            id: productId,
            sku: productId,
            slug: productId,
            name: "Return fixture",
            priceToman: 100,
          });
          await tx.insert(orders).values({
            id: orderId,
            cartId: randomUUID(),
            customerId,
            status: "delivered",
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
            itemsTotalToman: "100",
            payableToman: "100",
            reservationExpiresAt: now,
          });
          await tx.insert(orderLines).values({
            orderId,
            variantId: productId,
            name: "Return fixture",
            slug: productId,
            quantity: 1,
            priceToman: 100,
          });
          const request = requestReturnUseCase(
            (op) => op(new DrizzleReturnRepository(tx)),
            randomUUID,
            () => now,
          );
          const input = {
            customerId,
            orderId,
            variantId: productId,
            quantity: 1,
            reason: "Damaged",
            description: "",
          };
          await expect(
            request({ ...input, customerId: randomUUID() }),
          ).rejects.toMatchObject({ reasonCode: "return_order_not_found" });
          await expect(request(input)).resolves.toEqual(expect.any(String));
          await expect(request(input)).rejects.toMatchObject({
            reasonCode: "return_already_requested",
          });
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
