import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  categories,
  categoryProducts,
  productDiscounts,
  products,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { readStoreCatalog } from "./readStoreCatalog";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "store catalog page",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("pages normalized names by effective price, publication and stock", async () => {
      const rollback = new Error("rollback");
      await expect(
        db.transaction(async (tx) => {
          const marker = "qa" + randomUUID().replaceAll("-", "");
          const variants = [
            { price: 101, status: "Published", stock: 2, reserved: 1 },
            { price: 100, status: "Published", stock: 1, reserved: 0 },
            { price: 79, status: "Draft", stock: 2, reserved: 0 },
            { price: 79, status: "Published", stock: 2, reserved: 2 },
          ] as const;
          const ids = [];
          for (const [
            index,
            { price, status, stock, reserved },
          ] of variants.entries()) {
            const id = randomUUID();
            ids.push(id);
            await tx.insert(products).values({
              id,
              sku: marker + index,
              slug: marker + index,
              name: "کابل ۲ " + marker,
              priceToman: price,
              status,
            });
            await tx
              .insert(stockItems)
              .values({ variantId: id, onHand: stock, reserved });
          }
          await tx.insert(productDiscounts).values([
            {
              productId: ids[0],
              mode: "percent",
              value: 22,
              maxDiscountToman: 20,
            },
            {
              productId: ids[1],
              mode: "fixed",
              value: 21,
              endsAt: new Date(0),
            },
          ]);
          const options = {
            term: "كابل ٢ " + marker,
            stockOnly: true,
            maxPrice: 100,
            sort: "price-asc",
            pageSize: 1,
          } as const;
          const first = await readStoreCatalog(tx, { ...options, page: 1 });
          expect(first.pageCount).toBe(2);
          expect(
            first.items.map((row) => [row.product.id, row.priceToman]),
          ).toEqual([[ids[0], 81]]);
          const last = await readStoreCatalog(tx, { ...options, page: 400 });
          expect(last.page).toBe(2);
          expect(
            last.items.map((row) => [row.product.id, row.priceToman]),
          ).toEqual([[ids[1], 100]]);
          await tx
            .update(productDiscounts)
            .set({ maxDiscountToman: null })
            .where(eq(productDiscounts.productId, ids[0]));
          const rounded = await readStoreCatalog(tx, {
            ...options,
            maxPrice: 79,
            page: 1,
          });
          expect(rounded.items.map(({ priceToman }) => priceToman)).toEqual([
            79,
          ]);
          await expect(
            readStoreCatalog(tx, { ...options, term: marker + " %", page: 1 }),
          ).resolves.toEqual({ items: [], page: 1, pageCount: 0 });
          const root = randomUUID();
          const child = randomUUID();
          await tx
            .insert(categories)
            .values({ id: root, path: root, slug: marker, name: marker });
          await tx
            .insert(categories)
            .values({
              id: child,
              parentId: root,
              path: root + "/" + child,
              slug: marker + "-child",
              name: marker,
            });
          await tx.insert(categoryProducts).values([
            { categoryId: root, productId: ids[0] },
            { categoryId: child, productId: ids[0] },
            { categoryId: child, productId: ids[3] },
          ]);
          const category = await readStoreCatalog(tx, {
            ...options,
            categoryPath: root,
            stockOnly: true,
            page: 400,
          });
          expect(category.pageCount).toBe(1);
          expect(category.items.map(({ product }) => product.id)).toEqual([
            ids[0],
          ]);
          throw rollback;
        }),
      ).rejects.toBe(rollback);
    });
  },
);
