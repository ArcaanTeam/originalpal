import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import { listEditableFaq, saveFaq } from "./editFaq";
import { listPublishedFaq } from "./listPublishedFaq";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "FAQ publication",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));
    it("moves a saved draft in and out of the public FAQ", async () => {
      await expect(
        db.transaction(async (tx) => {
          const question = `FAQ fixture ${randomUUID()}`;
          const fields = {
            question,
            answer: "Delivery estimate",
            position: 123,
            published: false,
          };
          await expect(saveFaq(tx, { ...fields, id: null })).resolves.toBe(
            true,
          );
          const draft = (await listEditableFaq(tx)).find(
            (row) => row.question === question,
          );
          expect(draft?.published).toBe(false);
          if (!draft) throw new Error("Fixture missing from editor");
          const publicItem = async () =>
            (await listPublishedFaq(tx)).find((row) => row.id === draft.id);
          expect(await publicItem()).toBeUndefined();
          await saveFaq(tx, { ...fields, id: draft.id, published: true });
          expect(await publicItem()).toMatchObject({
            question,
            answer: fields.answer,
          });
          await saveFaq(tx, { ...fields, id: draft.id, published: false });
          expect(await publicItem()).toBeUndefined();
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
