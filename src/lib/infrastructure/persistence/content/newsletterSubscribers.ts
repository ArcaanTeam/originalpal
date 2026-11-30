import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { newsletterSubscribers } from "@/lib/infrastructure/persistence/drizzle/schema";

export async function saveNewsletterSubscriber(email: string): Promise<void> {
  await getDb()
    .insert(newsletterSubscribers)
    .values({ email })
    .onConflictDoNothing();
}
