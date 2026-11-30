import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import "server-only";
import type {
  NewSupportTicket,
  SupportTicketMessage,
  SupportTicketSummary,
} from "@/lib/application/port/support";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  orders,
  supportTicketMessages,
  supportTickets,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export function createCustomerTicket(
  db: DbExecutor,
  customerId: string,
  input: NewSupportTicket,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    if (input.orderId) {
      const [order] = await tx
        .select({ id: orders.id })
        .from(orders)
        .where(
          and(eq(orders.id, input.orderId), eq(orders.customerId, customerId)),
        )
        .for("share");
      if (!order) return false;
    }
    const id = randomUUID();
    await tx.insert(supportTickets).values({
      id,
      customerId,
      subject: input.subject,
      orderId: input.orderId,
    });
    await tx.insert(supportTicketMessages).values({
      id: randomUUID(),
      ticketId: id,
      sender: "customer",
      authorId: customerId,
      body: input.message,
    });
    return true;
  });
}

export function listCustomerTickets(
  db: DbExecutor,
  customerId: string,
  offset: number,
  limit: number,
): Promise<SupportTicketSummary[]> {
  return db
    .select({
      id: supportTickets.id,
      subject: supportTickets.subject,
      status: supportTickets.status,
      orderId: supportTickets.orderId,
      orderNumber: orders.number,
      createdAt: supportTickets.createdAt,
    })
    .from(supportTickets)
    .leftJoin(
      orders,
      and(
        eq(orders.id, supportTickets.orderId),
        eq(orders.customerId, customerId),
      ),
    )
    .where(eq(supportTickets.customerId, customerId))
    .orderBy(desc(supportTickets.createdAt), desc(supportTickets.id))
    .offset(offset)
    .limit(limit);
}

export function listCustomerTicketMessages(
  db: DbExecutor,
  customerId: string,
  ticketIds: string[],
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
    .innerJoin(
      supportTickets,
      eq(supportTickets.id, supportTicketMessages.ticketId),
    )
    .where(
      and(
        eq(supportTickets.customerId, customerId),
        inArray(supportTicketMessages.ticketId, ticketIds),
      ),
    )
    .orderBy(
      asc(supportTicketMessages.createdAt),
      asc(supportTicketMessages.id),
    );
}

export function appendCustomerTicketReply(
  db: DbExecutor,
  customerId: string,
  ticketId: string,
  body: string,
): Promise<"saved" | "missing" | "closed"> {
  return db.transaction(async (tx) => {
    const [ticket] = await tx
      .select({ status: supportTickets.status })
      .from(supportTickets)
      .where(
        and(
          eq(supportTickets.id, ticketId),
          eq(supportTickets.customerId, customerId),
        ),
      )
      .for("update");
    if (!ticket) return "missing";
    if (ticket.status === "closed") return "closed";
    await tx.insert(supportTicketMessages).values({
      id: randomUUID(),
      ticketId,
      sender: "customer",
      authorId: customerId,
      body,
    });
    return "saved";
  });
}
