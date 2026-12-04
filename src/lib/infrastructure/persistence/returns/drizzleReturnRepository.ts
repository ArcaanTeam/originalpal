import { count } from "drizzle-orm";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import "server-only";
import type { CollectionQuery } from "@/lib/application/collection/collection";
import type {
  AddStaffReturnNote,
  CustomerReturn,
  ReturnReviewRepository,
} from "@/lib/application/port/returns";
import type { ReturnRequestRepository } from "@/lib/application/usecase/returns/requestReturn";
import { earliestReturnableDelivery } from "@/lib/domain/order/returnWindow";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  pageSqlCollection,
  sqlCollectionClause,
} from "@/lib/infrastructure/persistence/drizzle/collection";
import {
  fulfillmentEvents,
  orderLines,
  orders,
  returnEvidenceFiles,
  returnRequests,
  returnStaffNotes,
  walletEntries,
} from "@/lib/infrastructure/persistence/drizzle/schema";

// Legacy delivered orders may predate fulfillment history.
const deliveryTime = sql<Date>`coalesce(
  (select ${fulfillmentEvents.createdAt} from ${fulfillmentEvents}
   where ${fulfillmentEvents.orderId} = ${orders.id} and ${fulfillmentEvents.status} = 'delivered'),
  ${orders.updatedAt}
)`.mapWith(orders.updatedAt);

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

  async findForStaff(id: string): Promise<CustomerReturn | null> {
    const [row] = await this.selectSummaries().where(eq(returnRequests.id, id));
    return row ?? null;
  }

  async pageForStaff(query: CollectionQuery) {
    const { where, orderBy } = sqlCollectionClause(query, {
      id: returnRequests.id,
      fallbackOrder: desc(returnRequests.createdAt),
      search: [orderLines.name, orders.number, returnRequests.reason],
      fields: {
        productName: orderLines.name,
        orderNumber: orders.number,
        status: returnRequests.status,
        quantity: returnRequests.quantity,
        date: returnRequests.createdAt,
      },
    });
    const [{ total }] = await this.db
      .select({ total: count() })
      .from(this.selectSummaries().where(where).as("matching_returns"));
    return pageSqlCollection(query, total, (offset, limit) =>
      this.selectSummaries()
        .where(where)
        .orderBy(...orderBy)
        .offset(offset)
        .limit(limit),
    );
  }

  listForStaff(offset: number, limit: number): Promise<CustomerReturn[]> {
    return this.selectSummaries()
      .orderBy(desc(returnRequests.createdAt), desc(returnRequests.id))
      .offset(offset)
      .limit(limit);
  }

  async insertStaffNote(input: AddStaffReturnNote, id: string) {
    const [row] = await this.db
      .insert(returnStaffNotes)
      .select(
        this.db
          .select({
            id: sql<string>`${id}::uuid`.as("id"),
            returnId: returnRequests.id,
            actorId: sql<string>`${input.actorId}::uuid`.as("actor_id"),
            author: sql<string>`${input.author}::text`.as("author"),
            note: sql<string>`${input.note}::text`.as("note"),
            createdAt: sql`CURRENT_TIMESTAMP`.as("created_at"),
          })
          .from(returnRequests)
          .where(eq(returnRequests.id, input.returnId)),
      )
      .returning({ id: returnStaffNotes.id });
    return Boolean(row);
  }

  listStaffNotes(returnIds: string[]) {
    return this.db
      .select({
        id: returnStaffNotes.id,
        returnId: returnStaffNotes.returnId,
        author: returnStaffNotes.author,
        note: returnStaffNotes.note,
        createdAt: returnStaffNotes.createdAt,
      })
      .from(returnStaffNotes)
      .where(inArray(returnStaffNotes.returnId, returnIds))
      .orderBy(desc(returnStaffNotes.createdAt), desc(returnStaffNotes.id));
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
        evidenceIds: sql<string[]>`ARRAY(
          SELECT ${returnEvidenceFiles.id}
          FROM ${returnEvidenceFiles}
          WHERE ${returnEvidenceFiles.returnId} = ${returnRequests.id}
          ORDER BY ${returnEvidenceFiles.createdAt}, ${returnEvidenceFiles.id}
        )`,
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

  listEligibleLines(customerId: string, orderId: string, now: Date) {
    const lines = this.eligibleLines(customerId, now, orderId);
    return this.db
      .select({
        variantId: lines.variantId,
        name: lines.name,
        quantity: lines.quantity,
      })
      .from(lines)
      .orderBy(lines.name, lines.variantId);
  }

  listEligibleOrders(customerId: string, now: Date) {
    const lines = this.eligibleLines(customerId, now);
    return this.db
      .selectDistinct({ id: lines.orderId, number: lines.orderNumber })
      .from(lines)
      .orderBy(desc(lines.orderNumber));
  }

  private eligibleLines(customerId: string, now: Date, orderId?: string) {
    return this.db
      .select({
        variantId: orderLines.variantId,
        name: orderLines.name,
        quantity: orderLines.quantity,
        orderId: orders.id,
        orderNumber: orders.number,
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
          orderId ? eq(orders.id, orderId) : undefined,
          eq(orders.customerId, customerId),
          eq(orders.status, "delivered"),
          sql`${deliveryTime} between ${earliestReturnableDelivery(now).toISOString()}::timestamptz and ${now.toISOString()}::timestamptz`,
          isNull(returnRequests.id),
        ),
      )
      .as("eligible_return_lines");
  }

  async find(customerId: string, orderId: string, variantId: string) {
    const [line] = await this.db
      .select({
        status: orders.status,
        quantity: orderLines.quantity,
        deliveredAt: deliveryTime,
      })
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
