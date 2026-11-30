import { randomUUID } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import "server-only";
import type { FaqEditorEntry, SaveFaqInput } from "@/lib/application/port/faq";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import { faqEntries } from "@/lib/infrastructure/persistence/drizzle/schema";

export function listEditableFaq(db: DbExecutor): Promise<FaqEditorEntry[]> {
  return db
    .select()
    .from(faqEntries)
    .orderBy(asc(faqEntries.position), asc(faqEntries.id));
}

export async function saveFaq(db: DbExecutor, { id, ...fields }: SaveFaqInput) {
  if (!id) {
    await db.insert(faqEntries).values({ ...fields, id: randomUUID() });
    return true;
  }
  const [row] = await db
    .update(faqEntries)
    .set(fields)
    .where(eq(faqEntries.id, id))
    .returning({ id: faqEntries.id });
  return Boolean(row);
}
