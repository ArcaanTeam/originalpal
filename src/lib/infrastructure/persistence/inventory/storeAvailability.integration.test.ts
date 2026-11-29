import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { createProduct, type ProductStatus } from "@/lib/domain/entity/product";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleInventoryRepository } from "./drizzleInventoryRepository";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "storefront stock availability",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("returns only published products with at least one unit beyond reservations", async () => {
      await expect(
        db.transaction(async (tx) => {
          const fixtures: {
            status: ProductStatus;
            onHand: number;
            reserved: number;
          }[] = [
            { status: "Published", onHand: 3, reserved: 2 },
            { status: "Published", onHand: 3, reserved: 3 },
            { status: "Published", onHand: 0, reserved: 0 },
            { status: "Draft", onHand: 3, reserved: 0 },
            { status: "Archived", onHand: 3, reserved: 0 },
          ];
          const ids: string[] = [];
          for (const { status, onHand, reserved } of fixtures) {
            const id = randomUUID();
            ids.push(id);
            await tx.insert(products).values(
              createProduct({
                id,
                sku: id,
                slug: id,
                name: "Inventory test",
                description: "",
                priceToman: 100,
                createdAt: new Date(),
                status,
              }),
            );
            if (onHand > 0)
              await tx
                .insert(stockItems)
                .values({ variantId: id, onHand, reserved });
          }

          const repository = new DrizzleInventoryRepository(tx);
          expect(await repository.listAvailableProductIds(ids)).toEqual(
            new Set([ids[0]]),
          );
          expect(await repository.listAvailableProductIds([])).toEqual(
            new Set(),
          );
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
