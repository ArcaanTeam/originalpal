import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { eq, sql } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/pg-core";
import { afterAll, describe, expect, it } from "vitest";
import { createProduct } from "@/lib/domain/entity/product";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  productVariants,
} from "@/lib/infrastructure/persistence/drizzle/schema";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "default product variants",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("backfills products that existed before the migration", async () => {
      const scripts = await Promise.all(
        ["0000_baseline", "0002_products", "0003_default_product_variants"].map(
          (name) =>
            readFile(
              new URL(`../../../../../drizzle/${name}.sql`, import.meta.url),
              "utf8",
            ),
        ),
      );
      const schemaName = `test_catalog_${randomUUID().replaceAll("-", "")}`;
      const currentSchema = getTableConfig(products).schema;
      const id = randomUUID();

      await expect(
        db.transaction(async (transaction) => {
          async function apply(migration: string) {
            for (const statement of migration
              .replaceAll(`"${currentSchema}"`, `"${schemaName}"`)
              .split("--> statement-breakpoint")) {
              await transaction.execute(sql.raw(statement));
            }
          }

          await apply(scripts[0]);
          await apply(scripts[1]);
          const table = sql`${sql.identifier(schemaName)}.products`;
          await transaction.execute(sql`
          INSERT INTO ${table} (id, sku, slug, name, price_toman)
          VALUES (${id}, 'LEGACY-1', 'legacy-42', 'Legacy product', 4500)
        `);
          await apply(scripts[2]);

          const result = await transaction.execute(sql`
          SELECT product.id, product.slug, variant.id AS variant_id, variant.sku, variant.price_toman
          FROM ${table} AS product
          JOIN ${sql.identifier(schemaName)}.product_variants AS variant
            ON variant.product_id = product.id AND variant.is_default
          WHERE product.id = ${id}
        `);
          expect(result.rows).toEqual([
            {
              id,
              slug: "legacy-42",
              variant_id: id,
              sku: "LEGACY-1",
              price_toman: "4500",
            },
          ]);
          transaction.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });

    it("assigns a stable ID and mirrors SKU and Toman price across existing product write paths", async () => {
      await expect(
        db.transaction(async (transaction) => {
          const id = randomUUID();
          const product = createProduct({
            id,
            sku: id,
            slug: id,
            name: "Variant fixture",
            priceToman: 100,
            description: "",
            createdAt: new Date("2026-01-01T00:00:00Z"),
          });
          const readVariants = () =>
            transaction
              .select()
              .from(productVariants)
              .where(eq(productVariants.productId, id));

          await transaction.insert(products).values(product);
          expect(await readVariants()).toMatchObject([
            {
              id,
              productId: id,
              isDefault: true,
              sku: product.sku,
              priceToman: 100,
            },
          ]);

          await transaction
            .update(products)
            .set({ sku: `NEW-${product.sku}`, priceToman: 200 })
            .where(eq(products.id, id));
          expect(await readVariants()).toMatchObject([
            {
              id,
              productId: id,
              isDefault: true,
              sku: `NEW-${product.sku}`,
              priceToman: 200,
            },
          ]);

          await transaction.delete(products).where(eq(products.id, id));
          expect(await readVariants()).toEqual([]);
          transaction.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
