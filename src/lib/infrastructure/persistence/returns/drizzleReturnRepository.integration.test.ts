import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { addReturnEvidence } from "@/lib/application/usecase/returns/addReturnEvidence";
import { refundToWallet } from "@/lib/application/usecase/returns/refundToWallet";
import { requestReturnUseCase } from "@/lib/application/usecase/returns/requestReturn";
import { reviewReturn } from "@/lib/application/usecase/returns/reviewReturn";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  customers,
  fulfillmentEvents,
  orderLines,
  orders,
  paymentReceipts,
  products,
  walletEntries,
  wallets,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { readCustomerWallet } from "@/lib/infrastructure/persistence/wallet/readCustomerWallet";
import { DrizzleReturnEvidenceRepository } from "./drizzleReturnEvidenceRepository";
import { DrizzleReturnRepository } from "./drizzleReturnRepository";
import { DrizzleWalletRefundRepository } from "./drizzleWalletRefundRepository";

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
            updatedAt: now,
          });
          await tx.insert(orderLines).values({
            orderId,
            variantId: productId,
            name: "Return fixture",
            slug: productId,
            quantity: 1,
            priceToman: 100,
          });
          const repository = new DrizzleReturnRepository(tx);
          await expect(
            repository.listEligibleLines(customerId, orderId, now),
          ).resolves.toEqual([
            { variantId: productId, name: "Return fixture", quantity: 1 },
          ]);
          await expect(
            repository.listEligibleLines(randomUUID(), orderId, now),
          ).resolves.toEqual([]);
          await expect(
            repository.listEligibleOrders(customerId, now),
          ).resolves.toEqual([expect.objectContaining({ id: orderId })]);
          await expect(
            repository.listEligibleOrders(randomUUID(), now),
          ).resolves.toEqual([]);
          const request = requestReturnUseCase(
            (op) => op(repository),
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
          await tx.insert(fulfillmentEvents).values({
            orderId,
            status: "delivered",
            actorId: randomUUID(),
            createdAt: new Date(now.getTime() - 8 * 86_400_000),
          });
          await expect(
            repository.listEligibleLines(customerId, orderId, now),
          ).resolves.toEqual([]);
          await expect(
            repository.listEligibleOrders(customerId, now),
          ).resolves.toEqual([]);
          await expect(request(input)).rejects.toMatchObject({
            reasonCode: "return_window_closed",
          });
          await tx
            .update(fulfillmentEvents)
            .set({ createdAt: now })
            .where(eq(fulfillmentEvents.orderId, orderId));
          const returnId = await request(input);
          const staffNote = {
            returnId,
            actorId: randomUUID(),
            author: "fixture-staff",
            note: "Private inspection note",
          };
          await expect(
            repository.insertStaffNote(staffNote, randomUUID()),
          ).resolves.toBe(true);
          await expect(
            repository.insertStaffNote(
              { ...staffNote, returnId: randomUUID() },
              randomUUID(),
            ),
          ).resolves.toBe(false);
          await expect(repository.listStaffNotes([returnId])).resolves.toEqual([
            expect.objectContaining({
              returnId,
              author: staffNote.author,
              note: staffNote.note,
            }),
          ]);
          const [customerReturn] = await repository.listForCustomer(customerId);
          expect(customerReturn).not.toHaveProperty("note");
          expect(customerReturn).not.toHaveProperty("staffNotes");
          const evidence = new DrizzleReturnEvidenceRepository(tx);
          const evidenceId = randomUUID();
          const upload = {
            returnId,
            mediaType: "image/jpeg",
            bytes: Uint8Array.of(255, 216, 255, 224),
          };
          await expect(
            addReturnEvidence(
              evidence,
              { ...upload, customerId: randomUUID() },
              evidenceId,
            ),
          ).rejects.toMatchObject({ reasonCode: "return_not_found" });
          await addReturnEvidence(
            evidence,
            { ...upload, customerId },
            evidenceId,
          );
          await expect(
            evidence.read(returnId, evidenceId, { customerId: randomUUID() }),
          ).resolves.toBeNull();
          await expect(
            evidence.read(returnId, evidenceId, { customerId }),
          ).resolves.toEqual({
            mediaType: upload.mediaType,
            bytes: Buffer.from(upload.bytes),
          });
          await expect(
            evidence.read(returnId, evidenceId, { staff: true }),
          ).resolves.toMatchObject({ mediaType: upload.mediaType });
          await expect(request(input)).rejects.toMatchObject({
            reasonCode: "return_already_requested",
          });
          await expect(
            repository.listEligibleLines(customerId, orderId, now),
          ).resolves.toEqual([]);
          await expect(repository.listForCustomer(customerId)).resolves.toEqual(
            [
              expect.objectContaining({
                orderId,
                productName: "Return fixture",
                evidenceIds: [evidenceId],
                quantity: 1,
                status: "requested",
              }),
            ],
          );
          await expect(
            repository.listForCustomer(randomUUID()),
          ).resolves.toEqual([]);
          const review = reviewReturn(repository);
          await expect(review(returnId, "received")).rejects.toMatchObject({
            reasonCode: "return_state_conflict",
          });
          await review(returnId, "approved");
          await expect(review(returnId, "rejected")).rejects.toMatchObject({
            reasonCode: "return_state_conflict",
          });
          await review(returnId, "received");
          await expect(repository.listForCustomer(customerId)).resolves.toEqual(
            [expect.objectContaining({ id: returnId, status: "received" })],
          );
          await tx.insert(paymentReceipts).values({
            orderId,
            provider: "test",
            reference: randomUUID(),
            amountToman: "100",
            outcome: "applied",
          });
          await tx.insert(wallets).values({ customerId, balanceToman: "20" });
          const refund = refundToWallet((operation) =>
            operation(new DrizzleWalletRefundRepository(tx)),
          );
          const actorId = randomUUID();
          await refund({ returnId, actorId });
          await expect(refund({ returnId, actorId })).rejects.toMatchObject({
            reasonCode: "return_state_conflict",
          });
          await expect(
            tx
              .select()
              .from(walletEntries)
              .where(eq(walletEntries.returnId, returnId)),
          ).resolves.toEqual([
            expect.objectContaining({
              actorId,
              customerId,
              amountToman: "100",
              balanceAfterToman: "120",
            }),
          ]);
          await expect(repository.listForCustomer(customerId)).resolves.toEqual(
            [expect.objectContaining({ id: returnId, status: "refunded" })],
          );
          await expect(
            readCustomerWallet(tx, customerId, 0, 25),
          ).resolves.toEqual({
            balanceToman: "120",
            credits: [
              expect.objectContaining({
                id: returnId,
                orderId,
                orderNumber: expect.any(Number),
                amountToman: "100",
                balanceAfterToman: "120",
              }),
            ],
          });
          await expect(
            readCustomerWallet(tx, customerId, 1, 25),
          ).resolves.toEqual({
            balanceToman: "120",
            credits: [],
          });
          await expect(
            readCustomerWallet(tx, randomUUID(), 0, 25),
          ).resolves.toEqual({
            balanceToman: "0",
            credits: [],
          });
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
