import { and, eq } from "drizzle-orm";
import "server-only";
import type { ReturnRequestRepository } from "@/lib/application/usecase/returns/requestReturn";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  orderLines,
  orders,
  returnRequests,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export class DrizzleReturnRepository implements ReturnRequestRepository {
  constructor(private readonly db: DbExecutor) {}

  async find(customerId: string, orderId: string, variantId: string) {
    const [line] = await this.db
      .select({ status: orders.status, quantity: orderLines.quantity })
      .from(orders)
      .innerJoin(orderLines, eq(orderLines.orderId, orders.id))
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.customerId, customerId),
          eq(orderLines.variantId, variantId),
        ),
      )
      .for("share", { of: orders });
    return line ?? null;
  }

  async save(row: Parameters<ReturnRequestRepository["save"]>[0]) {
    const [saved] = await this.db
      .insert(returnRequests)
      .values(row)
      .onConflictDoNothing({
        target: [returnRequests.orderId, returnRequests.variantId],
      })
      .returning({ id: returnRequests.id });
    return Boolean(saved);
  }
}
