import { randomUUID } from "node:crypto";
import { and, count, desc, eq, sql } from "drizzle-orm";
import "server-only";
import type { CollectionQuery } from "@/lib/application/collection/collection";
import type {
  ContactMessage,
  ContactMessageInput,
} from "@/lib/application/port/contact";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  pageSqlCollection,
  sqlCollectionClause,
} from "@/lib/infrastructure/persistence/drizzle/collection";
import { contactMessages } from "@/lib/infrastructure/persistence/drizzle/schema";

export function storeContactMessage(
  db: DbExecutor,
  input: ContactMessageInput,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`store-contact:${input.email}`}, 0))`,
    );
    const [recent] = await tx
      .select({ total: count() })
      .from(contactMessages)
      .where(
        and(
          eq(contactMessages.email, input.email),
          sql`${contactMessages.createdAt} >= now() - interval '10 minutes'`,
        ),
      );
    if (recent.total >= 3) return false;
    await tx.insert(contactMessages).values({ id: randomUUID(), ...input });
    return true;
  });
}

export async function pageContactMessages(
  db: DbExecutor,
  query: CollectionQuery,
) {
  const { where, orderBy } = sqlCollectionClause(query, {
    id: contactMessages.id,
    fallbackOrder: desc(contactMessages.createdAt),
    search: [
      contactMessages.subject,
      contactMessages.name,
      contactMessages.email,
      contactMessages.message,
    ],
    fields: {
      subject: contactMessages.subject,
      name: contactMessages.name,
      date: contactMessages.createdAt,
    },
  });
  const [{ total }] = await db
    .select({ total: count() })
    .from(contactMessages)
    .where(where);
  return pageSqlCollection(query, total, (offset, limit) =>
    db
      .select()
      .from(contactMessages)
      .where(where)
      .orderBy(...orderBy)
      .offset(offset)
      .limit(limit),
  );
}

export function listContactMessages(
  db: DbExecutor,
  offset: number,
  limit: number,
): Promise<ContactMessage[]> {
  return db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt), desc(contactMessages.id))
    .offset(offset)
    .limit(limit);
}
