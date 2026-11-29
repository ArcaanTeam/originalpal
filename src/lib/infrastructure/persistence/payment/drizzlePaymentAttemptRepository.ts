import { and, eq, gt, inArray, isNull, lte } from "drizzle-orm";
import "server-only";
import type {
  PaymentAttempt,
  PaymentAttemptRepository,
} from "@/lib/application/port/payment";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import { paymentAttempts } from "@/lib/infrastructure/persistence/drizzle/schema";

export class DrizzlePaymentAttemptRepository implements PaymentAttemptRepository {
  constructor(private readonly db: DbExecutor) {}

  async save(attempt: PaymentAttempt): Promise<boolean> {
    const rows = await this.db
      .insert(paymentAttempts)
      .values(attempt)
      .onConflictDoNothing()
      .returning({ authority: paymentAttempts.authority });
    return rows.length > 0;
  }

  async claimDue(
    provider: string,
    now: Date,
    limit: number,
  ): Promise<string[]> {
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60_000);
    const nextCheckAt = new Date(now.getTime() + 5 * 60_000);
    const due = this.db
      .select({ authority: paymentAttempts.authority })
      .from(paymentAttempts)
      .where(
        and(
          eq(paymentAttempts.provider, provider),
          isNull(paymentAttempts.resolvedAt),
          gt(paymentAttempts.createdAt, dayAgo),
          lte(paymentAttempts.nextCheckAt, now),
        ),
      )
      .orderBy(paymentAttempts.nextCheckAt, paymentAttempts.authority)
      .limit(limit)
      .for("update", { skipLocked: true });
    const claimed = await this.db
      .update(paymentAttempts)
      .set({ nextCheckAt })
      .where(
        and(
          eq(paymentAttempts.provider, provider),
          inArray(paymentAttempts.authority, due),
        ),
      )
      .returning({ authority: paymentAttempts.authority });
    return claimed.map(({ authority }) => authority);
  }

  async markResolved(
    provider: string,
    authority: string,
    now: Date,
  ): Promise<void> {
    await this.db
      .update(paymentAttempts)
      .set({ resolvedAt: now })
      .where(
        and(
          eq(paymentAttempts.provider, provider),
          eq(paymentAttempts.authority, authority),
          isNull(paymentAttempts.resolvedAt),
        ),
      );
  }

  async findReusable(provider: string, orderId: string) {
    const [attempt] = await this.db
      .select({ authority: paymentAttempts.authority })
      .from(paymentAttempts)
      .where(
        and(
          eq(paymentAttempts.provider, provider),
          eq(paymentAttempts.orderId, orderId),
        ),
      )
      .limit(1);
    return attempt ?? null;
  }

  async find(
    provider: string,
    authority: string,
  ): Promise<PaymentAttempt | null> {
    const [attempt] = await this.db
      .select({
        orderId: paymentAttempts.orderId,
        provider: paymentAttempts.provider,
        authority: paymentAttempts.authority,
        amountToman: paymentAttempts.amountToman,
      })
      .from(paymentAttempts)
      .where(
        and(
          eq(paymentAttempts.provider, provider),
          eq(paymentAttempts.authority, authority),
        ),
      );
    return attempt ?? null;
  }
}
