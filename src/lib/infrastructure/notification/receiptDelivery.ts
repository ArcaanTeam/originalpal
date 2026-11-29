import { z } from "zod";
import "server-only";
import { deliverReceiptsUseCase } from "@/lib/application/usecase/notification/deliverReceipts";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { DrizzleReceiptOutbox } from "./drizzleReceiptOutbox";

export function getReceiptDeliveryWorker() {
  const endpoint = z
    .url({ protocol: /^https$/ })
    .safeParse(process.env.RECEIPT_DELIVERY_URL);
  const token = process.env.RECEIPT_DELIVERY_TOKEN?.trim();
  if (!endpoint.success || !token) return null;

  return async () => {
    const outbox = new DrizzleReceiptOutbox(getDb());
    return deliverReceiptsUseCase({
      claim: (now, limit) => outbox.claim(now, limit),
      delivered: (orderId, now) => outbox.delivered(orderId, now),
      now: () => new Date(),
      send: async ({ number, mobile }, deliveryKey) => {
        const response = await fetch(endpoint.data, {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(10_000),
          headers: {
            Authorization: `Bearer ${token}`,
            "Idempotency-Key": deliveryKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            kind: "payment_receipt",
            orderNumber: number,
            mobile,
          }),
        });
        if (!response.ok) throw new Error("Receipt delivery rejected");
      },
    })();
  };
}
