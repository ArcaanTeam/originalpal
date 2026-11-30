import { randomUUID } from "node:crypto";
import { and, count, desc, eq, sql } from "drizzle-orm";
import "server-only";
import type {
  ContactMessage,
  ContactMessageInput,
} from "@/lib/application/port/contact";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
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
