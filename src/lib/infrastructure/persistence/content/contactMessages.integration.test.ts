import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import { listContactMessages, storeContactMessage } from "./contactMessages";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")("contact intake", () => {
  const db = createDatabase();
  afterAll(() => closeDatabase(db));
  it("saves visitor messages for staff and throttles repeated submissions", async () => {
    const input = {
      name: "آوا نمونه",
      email: `${randomUUID()}@example.test`,
      subject: "Delivery estimate",
      message: "When will my order arrive?",
    };

    await expect(
      db.transaction(async (tx) => {
        for (let index = 0; index < 3; index++) {
          await expect(storeContactMessage(tx, input)).resolves.toBe(true);
        }
        await expect(storeContactMessage(tx, input)).resolves.toBe(false);
        const rows = await listContactMessages(tx, 0, 25);
        expect(rows.filter((row) => row.email === input.email)).toEqual(
          Array.from({ length: 3 }, () => expect.objectContaining(input)),
        );
        tx.rollback();
      }),
    ).rejects.toThrow("Rollback");
  });
});
