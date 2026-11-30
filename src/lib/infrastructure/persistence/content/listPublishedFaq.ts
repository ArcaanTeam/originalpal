import { asc, eq } from "drizzle-orm";
import "server-only";
import type { PublishedFaq } from "@/lib/application/port/faq";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import { faqEntries } from "@/lib/infrastructure/persistence/drizzle/schema";

export function listPublishedFaq(db: DbExecutor): Promise<PublishedFaq[]> {
  return db
    .select({
      id: faqEntries.id,
      question: faqEntries.question,
      answer: faqEntries.answer,
    })
    .from(faqEntries)
    .where(eq(faqEntries.published, true))
    .orderBy(asc(faqEntries.position), asc(faqEntries.id));
}
