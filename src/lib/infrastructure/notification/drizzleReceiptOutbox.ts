import { and, eq, inArray, isNull, lte, sql } from "drizzle-orm";
import "server-only";
import type { ReceiptDelivery } from "@/lib/application/usecase/notification/deliverReceipts";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  orderNotificationOutbox as outbox,
  orders,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export class DrizzleReceiptOutbox {
  constructor(private readonly db: DbExecutor) {}

  async claim(now: Date, limit: number): Promise<ReceiptDelivery[]> {
    const due = this.db
      .select({ orderId: outbox.orderId })
      .from(outbox)
      .where(
        and(
          eq(outbox.kind, "payment_receipt"),
          isNull(outbox.deliveredAt),
          lte(outbox.nextDeliveryAt, now),
        ),
      )
      .orderBy(outbox.nextDeliveryAt, outbox.orderId)
      .limit(limit)
      .for("update", { skipLocked: true });

    const rows = await this.db
      .update(outbox)
      .set({
        nextDeliveryAt: new Date(now.getTime() + 5 * 60_000),
        deliveryAttempts: sql`${outbox.deliveryAttempts} + 1`,
      })
      .where(
        and(eq(outbox.kind, "payment_receipt"), inArray(outbox.orderId, due)),
      )
      .returning({ orderId: outbox.orderId });

    if (rows.length === 0) return [];
    return this.db
      .select({
        orderId: orders.id,
        number: orders.number,
        mobile: sql<string>`${orders.address}->>'mobile'`,
      })
      .from(orders)
      .where(
        inArray(
          orders.id,
          rows.map(({ orderId }) => orderId),
        ),
      );
  }

  async delivered(orderId: string, now: Date): Promise<void> {
    await this.db
      .update(outbox)
      .set({ deliveredAt: now })
      .where(
        and(
          eq(outbox.orderId, orderId),
          eq(outbox.kind, "payment_receipt"),
          isNull(outbox.deliveredAt),
        ),
      );
  }
}
