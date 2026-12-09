import { and, asc, eq, exists, like, or, sql } from "drizzle-orm";
import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { CategoryRepository } from "@/lib/application/port/category";
import type { Category } from "@/lib/domain/entity/category";
import {
  getDb,
  type DbExecutor,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  categories,
  categoryProducts,
  products,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { productRecordToDomain } from "@/lib/infrastructure/persistence/product/mapper";

export function categoryMembership(db: DbExecutor, path: string) {
  const membership = db
    .select({ found: sql`1` })
    .from(categoryProducts)
    .innerJoin(categories, eq(categoryProducts.categoryId, categories.id))
    .where(
      and(
        eq(categoryProducts.productId, products.id),
        or(eq(categories.path, path), like(categories.path, `${path}/%`)),
      ),
    );
  return exists(membership);
}

export class DrizzleCategoryRepository implements CategoryRepository {
  constructor(private readonly db: DbExecutor = getDb()) {}

  async findById(id: string) {
    const [row] = await this.db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);
    return row ?? null;
  }

  async findBySlug(slug: string) {
    const [row] = await this.db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);
    return row ?? null;
  }

  list() {
    return this.db
      .select()
      .from(categories)
      .orderBy(asc(categories.name), asc(categories.slug));
  }

  async delete(id: string) {
    try {
      const [row] = await this.db
        .delete(categories)
        .where(eq(categories.id, id))
        .returning({ id: categories.id });
      if (!row) throw notFound("category_not_found", "category not found");
    } catch (error) {
      const cause = error instanceof Error ? error.cause : undefined;
      if (
        cause &&
        typeof cause === "object" &&
        "code" in cause &&
        cause.code === "23503"
      ) {
        throw conflict(
          "category_in_use",
          "ابتدا زیرمجموعه‌ها یا کوپن‌های وابسته به این دسته را تغییر دهید.",
        );
      }
      throw error;
    }
  }

  async save(category: Category) {
    try {
      const [row] = await this.db
        .insert(categories)
        .values(category)
        .onConflictDoNothing({ target: categories.slug })
        .returning();
      if (!row)
        throw conflict("category_slug_taken", "category slug already exists");
      return row;
    } catch (error) {
      const cause = error instanceof Error ? error.cause : undefined;
      if (
        cause &&
        typeof cause === "object" &&
        "constraint" in cause &&
        cause.constraint === "categories_parent_id_fkey"
      ) {
        throw notFound(
          "category_parent_not_found",
          "parent category not found",
        );
      }
      throw error;
    }
  }

  async getSubtreeHeight(path: string) {
    const [row] = await this.db
      .select({
        depth: sql<number>`max(array_length(string_to_array(${categories.path}, '/'), 1))`,
      })
      .from(categories)
      .where(or(eq(categories.path, path), like(categories.path, `${path}/%`)));
    return (row?.depth ?? path.split("/").length) - path.split("/").length + 1;
  }

  async update(category: Category, previousPath: string) {
    try {
      const { id, ...values } = category;
      const [updated] = await this.db
        .update(categories)
        .set(values)
        .where(eq(categories.id, id))
        .returning();
      if (!updated) throw notFound("category_not_found", "category not found");

      if (previousPath !== category.path) {
        await this.db
          .update(categories)
          .set({
            path: sql`${category.path}::text || substr(${categories.path}, ${previousPath.length + 1}::integer)`,
          })
          .where(like(categories.path, `${previousPath}/%`));
      }
      return updated;
    } catch (error) {
      const cause = error instanceof Error ? error.cause : undefined;
      if (
        cause &&
        typeof cause === "object" &&
        "constraint" in cause &&
        cause.constraint === "categories_slug_key"
      ) {
        throw conflict("category_slug_taken", "category slug already exists");
      }
      throw error;
    }
  }

  listAssignments() {
    return this.db.select().from(categoryProducts);
  }

  async setAssignment(
    categoryId: string,
    productId: string,
    assigned: boolean,
  ) {
    if (assigned) {
      await this.db
        .insert(categoryProducts)
        .values({ categoryId, productId })
        .onConflictDoNothing();
    } else {
      await this.db
        .delete(categoryProducts)
        .where(
          and(
            eq(categoryProducts.categoryId, categoryId),
            eq(categoryProducts.productId, productId),
          ),
        );
    }
  }

  async listPublishedProducts(category: Category) {
    const rows = await this.db
      .select()
      .from(products)
      .where(
        and(
          eq(products.status, "Published"),
          categoryMembership(this.db, category.path),
        ),
      )
      .orderBy(asc(products.createdAt), asc(products.id));
    return rows.map(productRecordToDomain);
  }
}

// Serialize tree changes before reading parent paths, including concurrent child creation.
export function writeCategoryTree<T>(
  operation: (repository: CategoryRepository) => Promise<T>,
) {
  return getDb().transaction(async (tx) => {
    await tx.execute(sql`LOCK TABLE ${categories} IN SHARE ROW EXCLUSIVE MODE`);
    return operation(new DrizzleCategoryRepository(tx));
  });
}
