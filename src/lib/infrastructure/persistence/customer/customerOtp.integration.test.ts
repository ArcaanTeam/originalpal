import { randomInt, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { issueCustomerOtpUseCase } from "@/lib/application/usecase/customer/issueCustomerOtp";
import { signInCustomerUseCase } from "@/lib/application/usecase/customer/signInCustomer";
import { createCustomerOtpCrypto } from "@/lib/infrastructure/customer/customerOtpCrypto";
import {
  hashCustomerSessionToken,
  mintCustomerSessionToken,
} from "@/lib/infrastructure/customer/customerSessionToken";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  customers,
  customerOtpChallenges,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleCustomerOtpRepository } from "./drizzleCustomerOtpRepository";
import { DrizzleCustomerSessions } from "./drizzleCustomerSessions";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "customer OTP persistence",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("limits concurrent sends, invalidates the prior code, and caps an hourly window", async () => {
      const mobile = `09${String(randomInt(1_000_000_000)).padStart(9, "0")}`;
      const sent: string[] = [];
      let currentTime = Date.now();
      const crypto = createCustomerOtpCrypto(
        "integration-test-secret-with-at-least-32-characters",
      );
      const issue = issueCustomerOtpUseCase({
        ...crypto,
        id: randomUUID,
        now: () => new Date(currentTime),
        reserve: (challenge, limits) =>
          db.transaction((tx) =>
            new DrizzleCustomerOtpRepository(tx).reserve(challenge, limits),
          ),
        send: async (recipient) => {
          sent.push(recipient);
        },
      });

      try {
        const concurrent = await Promise.allSettled([
          issue(mobile),
          issue(mobile),
        ]);
        expect(concurrent.map(({ status }) => status).sort()).toEqual([
          "fulfilled",
          "rejected",
        ]);
        const success = concurrent.find(
          (result) => result.status === "fulfilled",
        );
        if (!success) throw new Error("No challenge issued");

        for (let index = 0; index < 4; index++) {
          currentTime += 60_000;
          await issue(mobile);
        }
        currentTime += 60_000;
        await expect(issue(mobile)).rejects.toMatchObject({
          reasonCode: "customer_otp_rate_limited",
        });
        expect(sent).toEqual(Array(5).fill(mobile));
        const [original] = await db
          .select()
          .from(customerOtpChallenges)
          .where(eq(customerOtpChallenges.id, success.value.id));
        expect(original.consumed).toBe(true);
      } finally {
        await db
          .delete(customerOtpChallenges)
          .where(eq(customerOtpChallenges.mobile, mobile));
      }
    });

    it("persists failed attempts and serializes concurrent correct submissions", async () => {
      const id = randomUUID();
      const mobile = `09${String(randomInt(1_000_000_000)).padStart(9, "0")}`;
      const now = new Date();
      const crypto = createCustomerOtpCrypto(
        "integration-test-secret-with-at-least-32-characters",
      );
      await new DrizzleCustomerOtpRepository(db).save({
        id,
        mobile,
        codeHash: crypto.digest(id, mobile, "123456"),
        expiresAt: new Date(now.getTime() + 60_000),
        attemptsRemaining: 3,
        createdAt: now,
      });
      try {
        const signIn = signInCustomerUseCase({
          transact: (run) =>
            db.transaction((tx) => run(new DrizzleCustomerOtpRepository(tx))),
          matches: crypto.matches,
          mint: mintCustomerSessionToken,
          now: () => now,
        });
        expect(await signIn(id, "invalid", "123456")).toBeNull();
        expect(await signIn(id, mobile, "111111")).toBeNull();
        const [row] = await db
          .select()
          .from(customerOtpChallenges)
          .where(eq(customerOtpChallenges.id, id));
        expect(row.attemptsRemaining).toBe(2);
        const results = await Promise.all([
          signIn(id, mobile, "123456"),
          signIn(id, mobile, "123456"),
        ]);
        expect(results.filter(Boolean)).toHaveLength(1);
        const session = results.find(Boolean);
        if (!session) throw new Error("No session issued");
        const sessions = new DrizzleCustomerSessions(db);
        const hash = hashCustomerSessionToken(session.token);
        expect(await sessions.read(hash, now)).toMatchObject({ mobile });
        expect(await sessions.read(hash, session.expiresAt)).toBeNull();
        await sessions.revoke(hash);
        expect(await sessions.read(hash, now)).toBeNull();
      } finally {
        await db.delete(customers).where(eq(customers.mobile, mobile));
        await db
          .delete(customerOtpChallenges)
          .where(eq(customerOtpChallenges.id, id));
      }
    });
  },
);
