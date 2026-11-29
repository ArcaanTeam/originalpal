import { eq } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { customers } from "@/lib/infrastructure/persistence/drizzle/schema";

export async function saveCustomerDisplayName(
  customerId: string,
  displayName: string | null,
) {
  const [row] = await getDb()
    .update(customers)
    .set({ displayName })
    .where(eq(customers.id, customerId))
    .returning({ id: customers.id });
  return Boolean(row);
}
