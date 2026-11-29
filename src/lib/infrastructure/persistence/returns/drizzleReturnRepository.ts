import { and, desc, eq, isNull } from "drizzle-orm";
import "server-only";
import type {
  CustomerReturn,
  ReturnReviewRepository,
} from "@/lib/application/port/returns";
import type { ReturnRequestRepository } from "@/lib/application/usecase/returns/requestReturn";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  orderLines,
  orders,
  returnRequests,
  walletEntries,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export class DrizzleReturnRepository
  implements ReturnRequestRepository, ReturnReviewRepository
{
  constructor(private readonly db: DbExecutor) {}

  async compareAndSet(
    ...[id, previous, next]: Parameters<ReturnReviewRepository["compareAndSet"]>
  ) {
    const [updated] = await this.db
      .update(returnRequests)
      .set({ status: next })
      .where(
        and(eq(returnRequests.id, id), eq(returnRequests.status, previous)),
      )
      .returning({ id: returnRequests.id });
    return Boolean(updated);
  }

  async exists(id: string) {
    const [row] = await this.db
      .select({ id: returnRequests.id })
      .from(returnRequests)
      .where(eq(returnRequests.id, id));
    return Boolean(row);
  }

  listForCustomer(customerId: string): Promise<CustomerReturn[]> {
    return this.selectSummaries()
      .where(eq(orders.customerId, customerId))
      .orderBy(desc(returnRequests.createdAt), desc(returnRequests.id));
  }

  listForStaff(offset: number, limit: number): Promise<CustomerReturn[]> {
    return this.selectSummaries()
      .orderBy(desc(returnRequests.createdAt), desc(returnRequests.id))
      .offset(offset)
      .limit(limit);
  }

  private selectSummaries() {
    return this.db
      .select({
        id: returnRequests.id,
        orderId: returnRequests.orderId,
        orderNumber: orders.number,
        variantId: returnRequests.variantId,
        productName: orderLines.name,
        quantity: returnRequests.quantity,
        reason: returnRequests.reason,
        description: returnRequests.description,
        status: returnRequests.status,
        walletRefundToman: walletEntries.amountToman,
        createdAt: returnRequests.createdAt,
      })
      .from(returnRequests)
      .leftJoin(walletEntries, eq(walletEntries.returnId, returnRequests.id))
      .innerJoin(orders, eq(orders.id, returnRequests.orderId))
      .innerJoin(
        orderLines,
        and(
          eq(orderLines.orderId, returnRequests.orderId),
          eq(orderLines.variantId, returnRequests.variantId),
        ),
      );
  }

  listEligibleLines(customerId: string, orderId: string) {
    return this.db
      .select({
        variantId: orderLines.variantId,
        name: orderLines.name,
        quantity: orderLines.quantity,
      })
      .from(orderLines)
      .innerJoin(orders, eq(orders.id, orderLines.orderId))
      .leftJoin(
        returnRequests,
        and(
          eq(returnRequests.orderId, orderLines.orderId),
          eq(returnRequests.variantId, orderLines.variantId),
        ),
      )
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.customerId, customerId),
          eq(orders.status, "delivered"),
          isNull(returnRequests.id),
        ),
      )
      .orderBy(orderLines.name, orderLines.variantId);
  }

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
      .for("share");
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
