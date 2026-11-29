import { and, desc, eq, gt, sql } from "drizzle-orm";
import "server-only";
import type {
  customerOtpIssueLimits,
  NewCustomerOtp,
} from "@/lib/application/usecase/customer/issueCustomerOtp";
import type { CustomerOtpVerificationRepository } from "@/lib/application/usecase/customer/verifyCustomerOtp";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import { customerOtpChallenges as challenges } from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleCustomerSessions } from "./drizzleCustomerSessions";

export class DrizzleCustomerOtpRepository implements CustomerOtpVerificationRepository {
  constructor(private readonly db: DbExecutor) {}

  createSession(
    mobile: string,
    tokenHash: string,
    createdAt: Date,
    expiresAt: Date,
  ) {
    return new DrizzleCustomerSessions(this.db).createSession(
      mobile,
      tokenHash,
      createdAt,
      expiresAt,
    );
  }

  async save(challenge: typeof challenges.$inferInsert): Promise<void> {
    await this.db.insert(challenges).values(challenge);
  }

  /** Run inside the same transaction as the advisory lock. */
  async reserve(
    challenge: NewCustomerOtp,
    limits: typeof customerOtpIssueLimits,
  ): Promise<boolean> {
    const { mobile, createdAt } = challenge;
    const now = createdAt.getTime();
    await this.db.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`customer-otp:${mobile}`}, 0))`,
    );
    const recent = await this.db
      .select({ createdAt: challenges.createdAt })
      .from(challenges)
      .where(
        and(
          eq(challenges.mobile, mobile),
          gt(challenges.createdAt, new Date(now - limits.windowMs)),
        ),
      )
      .orderBy(desc(challenges.createdAt))
      .limit(limits.maxPerWindow);
    if (
      recent.length >= limits.maxPerWindow ||
      (recent[0] && recent[0].createdAt.getTime() > now - limits.cooldownMs)
    )
      return false;

    await this.db
      .update(challenges)
      .set({ consumed: true })
      .where(
        and(
          eq(challenges.mobile, mobile),
          gt(challenges.expiresAt, createdAt),
          eq(challenges.consumed, false),
        ),
      );
    await this.save(challenge);
    return true;
  }

  async lock(id: string, mobile: string) {
    const [challenge] = await this.db
      .select({
        codeHash: challenges.codeHash,
        expiresAt: challenges.expiresAt,
        attemptsRemaining: challenges.attemptsRemaining,
      })
      .from(challenges)
      .where(
        and(
          eq(challenges.id, id),
          eq(challenges.mobile, mobile),
          eq(challenges.consumed, false),
        ),
      )
      .for("update");
    return challenge ?? null;
  }

  async consumeAttempt(id: string): Promise<void> {
    await this.db
      .update(challenges)
      .set({ attemptsRemaining: sql`${challenges.attemptsRemaining} - 1` })
      .where(
        and(
          eq(challenges.id, id),
          gt(challenges.attemptsRemaining, 0),
          eq(challenges.consumed, false),
        ),
      );
  }

  async consumeChallenge(id: string): Promise<void> {
    await this.db
      .update(challenges)
      .set({ consumed: true })
      .where(eq(challenges.id, id));
  }
}
