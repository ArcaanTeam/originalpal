import { and, eq, gt } from "drizzle-orm";
import "server-only";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  customers,
  customerSessions,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export class DrizzleCustomerSessions {
  constructor(private readonly db: DbExecutor) {}

  async createSession(
    mobile: string,
    tokenHash: string,
    createdAt: Date,
    expiresAt: Date,
  ): Promise<void> {
    const [customer] = await this.db
      .insert(customers)
      .values({ mobile, createdAt })
      .onConflictDoUpdate({ target: customers.mobile, set: { mobile } })
      .returning({ id: customers.id });
    await this.db
      .insert(customerSessions)
      .values({ tokenHash, createdAt, expiresAt, customerId: customer.id });
  }

  async read(tokenHash: string, now: Date) {
    const [customer] = await this.db
      .select({
        id: customers.id,
        mobile: customers.mobile,
        displayName: customers.displayName,
      })
      .from(customerSessions)
      .innerJoin(customers, eq(customerSessions.customerId, customers.id))
      .where(
        and(
          eq(customerSessions.tokenHash, tokenHash),
          gt(customerSessions.expiresAt, now),
        ),
      );
    return customer ?? null;
  }

  async revoke(tokenHash: string): Promise<void> {
    await this.db
      .delete(customerSessions)
      .where(eq(customerSessions.tokenHash, tokenHash));
  }
}
