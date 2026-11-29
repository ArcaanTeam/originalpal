import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { getProductBySlugUseCase } from "@/lib/application/usecase/product/createProduct";
import { updateProductUseCase } from "@/lib/application/usecase/product/updateProduct";
import { createProduct } from "@/lib/domain/entity/product";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import { products } from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleProductRepository } from "./drizzleProductRepository";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "Drizzle product publishing",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("reserves previous slugs and resolves them directly to the current published slug", async () => {
      await expect(
        db.transaction(async (tx) => {
          const repo = new DrizzleProductRepository(tx);
          const id = randomUUID();
          const original = createProduct({
            id,
            sku: id,
            slug: id,
            name: "Slug fixture",
            description: "",
            priceToman: 100,
            status: "Published",
            createdAt: new Date(),
          });
          await repo.save(original);
          const updated = await repo.update(
            { ...original, slug: `${id}-new` },
            original.updatedAt,
          );
          expect(await repo.findPublishedSlugRedirect(id)).toBe(updated?.slug);
          expect(
            await repo.findPublishedSlugRedirect(updated!.slug),
          ).toBeNull();
          await expect(
            tx.transaction(async (nested) => {
              const other = randomUUID();
              await new DrizzleProductRepository(nested).save({
                ...original,
                id: other,
                sku: other,
              });
            }),
          ).rejects.toMatchObject({ reasonCode: "product_slug_taken" });
          await repo.update(
            { ...updated!, status: "Archived" },
            updated!.updatedAt,
          );
          expect(await repo.findPublishedSlugRedirect(id)).toBeNull();
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });

    it("publishes and archives an existing product and rejects a stale write", async () => {
      await expect(
        db.transaction(async (transaction) => {
          const repository = new DrizzleProductRepository(transaction);
          const id = randomUUID();
          const date = new Date("2026-01-01T00:00:00.000Z");
          const draft = createProduct({
            id,
            sku: id,
            slug: id,
            name: "Publication test",
            description: "",
            priceToman: 100,
            createdAt: date,
          });
          // PostgreSQL defaults can store fractions smaller than a JavaScript Date can represent.
          await transaction.insert(products).values({
            ...draft,
            updatedAt: sql`'2026-01-01 00:00:00.000123+00'::timestamptz`,
          });

          const storefront = getProductBySlugUseCase({
            productRepository: repository,
          });
          const update = updateProductUseCase({
            productRepository: repository,
            now: () => date,
          });
          await expect(storefront(draft.slug)).rejects.toMatchObject({
            reasonCode: "product_not_found",
          });

          const published = await update({
            ...draft,
            status: "Published",
            expectedUpdatedAt: date,
          });
          expect(await storefront(draft.slug)).toEqual(published);
          expect(
            (await repository.listPublished()).some(
              (product) => product.id === id,
            ),
          ).toBe(true);
          expect(
            await repository.update({ ...draft, name: "Stale edit" }, date),
          ).toBeNull();

          await update({
            ...published,
            status: "Archived",
            expectedUpdatedAt: published.updatedAt,
          });
          await expect(storefront(draft.slug)).rejects.toMatchObject({
            reasonCode: "product_not_found",
          });
          expect(
            (await repository.listPublished()).some(
              (product) => product.id === id,
            ),
          ).toBe(false);
          transaction.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
