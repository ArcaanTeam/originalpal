import { randomUUID } from "node:crypto";
import { count } from "drizzle-orm";
import { asc, desc, eq } from "drizzle-orm";
import "server-only";
import type { CollectionQuery } from "@/lib/application/collection/collection";
import type {
  StaffTicketSummary,
  StaffTicketUpdate,
  SupportTicketMessage,
} from "@/lib/application/port/support";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  pageSqlCollection,
  sqlCollectionClause,
} from "@/lib/infrastructure/persistence/drizzle/collection";
import {
  customers,
  orders,
  supportTicketMessages,
  supportTickets,
  users,
} from "@/lib/infrastructure/persistence/drizzle/schema";

function selectStaffTickets(db: DbExecutor) {
  return db
    .select({
      id: supportTickets.id,
      subject: supportTickets.subject,
      status: supportTickets.status,
      priority: supportTickets.priority,
      createdAt: supportTickets.createdAt,
      orderId: supportTickets.orderId,
      orderNumber: orders.number,
      customerName: customers.displayName,
      customerMobile: customers.mobile,
      assigneeName: users.username,
    })
    .from(supportTickets)
    .innerJoin(customers, eq(customers.id, supportTickets.customerId))
    .leftJoin(orders, eq(orders.id, supportTickets.orderId))
    .leftJoin(users, eq(users.id, supportTickets.assigneeId));
}

export async function pageStaffTickets(db: DbExecutor, query: CollectionQuery) {
  const { where, orderBy } = sqlCollectionClause(query, {
    id: supportTickets.id,
    fallbackOrder: desc(supportTickets.createdAt),
    search: [
      supportTickets.subject,
      customers.displayName,
      customers.mobile,
      users.username,
    ],
    fields: {
      subject: supportTickets.subject,
      status: supportTickets.status,
      priority: supportTickets.priority,
      customer: customers.displayName,
      date: supportTickets.createdAt,
    },
  });
  const [{ total }] = await db
    .select({ total: count() })
    .from(selectStaffTickets(db).where(where).as("matching_tickets"));
  return pageSqlCollection(query, total, (offset, limit) =>
    selectStaffTickets(db)
      .where(where)
      .orderBy(...orderBy)
      .offset(offset)
      .limit(limit),
  );
}

export function listStaffTickets(
  db: DbExecutor,
  offset: number,
  limit: number,
): Promise<StaffTicketSummary[]> {
  return selectStaffTickets(db)
    .orderBy(desc(supportTickets.createdAt), desc(supportTickets.id))
    .offset(offset)
    .limit(limit);
}

export async function readStaffTicket(
  db: DbExecutor,
  id: string,
): Promise<StaffTicketSummary | null> {
  const [row] = await selectStaffTickets(db).where(eq(supportTickets.id, id));
  return row ?? null;
}

export function readStaffTicketMessages(
  db: DbExecutor,
  id: string,
): Promise<SupportTicketMessage[]> {
  return db
    .select({
      id: supportTicketMessages.id,
      ticketId: supportTicketMessages.ticketId,
      sender: supportTicketMessages.sender,
      body: supportTicketMessages.body,
      createdAt: supportTicketMessages.createdAt,
    })
    .from(supportTicketMessages)
    .where(eq(supportTicketMessages.ticketId, id))
    .orderBy(
      asc(supportTicketMessages.createdAt),
      asc(supportTicketMessages.id),
    );
}

export function updateStaffTicket(
  db: DbExecutor,
  input: StaffTicketUpdate,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(supportTickets)
      .set({
        status: input.status,
        priority: input.priority,
        ...(input.assignSelf ? { assigneeId: input.actorId } : {}),
      })
      .where(eq(supportTickets.id, input.id))
      .returning({ id: supportTickets.id });
    if (!updated) return false;
    if (input.reply) {
      await tx.insert(supportTicketMessages).values({
        id: randomUUID(),
        ticketId: input.id,
        sender: "staff",
        authorId: input.actorId,
        body: input.reply,
      });
    }
    return true;
  });
}
