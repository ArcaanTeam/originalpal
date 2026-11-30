import { and, asc, eq, inArray, sql } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  supportTicketAttachments as files,
  supportTickets as tickets,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export function addTicketAttachment(
  customerId: string,
  ticketId: string,
  mediaType: string,
  bytes: Uint8Array,
) {
  return getDb().transaction(async (tx) => {
    const [ticket] = await tx
      .select({ status: tickets.status })
      .from(tickets)
      .where(and(eq(tickets.id, ticketId), eq(tickets.customerId, customerId)))
      .for("update");
    if (!ticket) return "missing" as const;
    if (ticket.status === "closed") return "closed" as const;
    const [existing] = await tx
      .select({ total: sql<number>`count(*)`.mapWith(Number) })
      .from(files)
      .where(eq(files.ticketId, ticketId));
    if (existing.total >= 5) return "limit" as const;
    const [file] = await tx
      .insert(files)
      .values({ ticketId, mediaType, bytes: Buffer.from(bytes) })
      .returning({ id: files.id });
    return file;
  });
}

export async function readTicketAttachment(
  customerId: string,
  ticketId: string,
  id: string,
) {
  const [file] = await getDb()
    .select({ mediaType: files.mediaType, bytes: files.bytes })
    .from(files)
    .innerJoin(tickets, eq(tickets.id, files.ticketId))
    .where(
      and(
        eq(tickets.customerId, customerId),
        eq(files.ticketId, ticketId),
        eq(files.id, id),
      ),
    );
  return file ?? null;
}

export function listTicketAttachments(customerId: string, ticketIds: string[]) {
  if (!ticketIds.length) return Promise.resolve([]);
  return getDb()
    .select({ id: files.id, ticketId: files.ticketId })
    .from(files)
    .innerJoin(tickets, eq(tickets.id, files.ticketId))
    .where(
      and(
        eq(tickets.customerId, customerId),
        inArray(files.ticketId, ticketIds),
      ),
    )
    .orderBy(asc(files.createdAt), asc(files.id));
}
