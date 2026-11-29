import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import {
  createCategoryUseCase,
  updateCategoryUseCase,
} from "@/lib/application/usecase/category/manageCategories";
import { createProduct } from "@/lib/domain/entity/product";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import { products } from "@/lib/infrastructure/persistence/drizzle/schema";
import { DrizzleCategoryRepository } from "./drizzleCategoryRepository";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "category subtree moves",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));

    it("rewrites descendant paths and retains memberships when moving across roots", async () => {
      await expect(
        db.transaction(async (tx) => {
          const repository = new DrizzleCategoryRepository(tx);
          const create = createCategoryUseCase(repository, randomUUID);
          const update = updateCategoryUseCase(repository);
          const branch = async (parentId: string | null) =>
            create({ name: "Fixture", slug: randomUUID(), parentId });
          const oldRoot = await branch(null);
          const newRoot = await branch(null);
          const moved = await branch(oldRoot.id);
          const child = await branch(moved.id);
          const id = randomUUID();
          await tx.insert(products).values(
            createProduct({
              id,
              sku: id,
              slug: id,
              name: "Fixture",
              description: "",
              priceToman: 100,
              status: "Published",
              createdAt: new Date(),
            }),
          );
          await repository.setAssignment(child.id, id, true);
          expect(
            (await repository.listPublishedProducts(oldRoot)).map(
              (product) => product.id,
            ),
          ).toContain(id);

          const updated = await update({
            ...moved,
            slug: randomUUID(),
            parentId: newRoot.id,
          });
          expect(await repository.findById(child.id)).toMatchObject({
            path: `${updated.path}/${child.id}`,
            parentId: moved.id,
          });
          expect(await repository.listPublishedProducts(oldRoot)).toEqual([]);
          expect(
            (await repository.listPublishedProducts(newRoot)).map(
              (product) => product.id,
            ),
          ).toContain(id);
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
