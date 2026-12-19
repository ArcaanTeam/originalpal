import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import "server-only";
import { conflict } from "@/lib/application/errors";
import type { ProductRepository } from "@/lib/application/port/product";
import type { Product } from "@/lib/domain/entity/product";
import {
  getDb,
  type DbExecutor,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  productSlugs,
  productVariants,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { productRecordToDomain, productToRecord } from "./mapper";

export class DrizzleProductRepository implements ProductRepository {
  constructor(private readonly db: DbExecutor = getDb()) {}

  async findById(id: string): Promise<Product | null> {
    const [row] = await this.db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);
    return row ? productRecordToDomain(row) : null;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const [row] = await this.db
      .select()
      .from(products)
      .where(eq(products.sku, sku.trim().toUpperCase()))
      .limit(1);
    return row ? productRecordToDomain(row) : null;
  }

  async findBySlug(slug: string): Promise<Product | null> {
    const [row] = await this.db
      .select()
      .from(products)
      .where(eq(products.slug, slug.trim().toLowerCase()))
      .limit(1);
    return row ? productRecordToDomain(row) : null;
  }

  async findPublishedSlugRedirect(slug: string): Promise<string | null> {
    const [row] = await this.db
      .select({ slug: products.slug })
      .from(productSlugs)
      .innerJoin(products, eq(productSlugs.productId, products.id))
      .where(
        and(
          eq(productSlugs.slug, slug),
          eq(products.status, "Published"),
          ne(products.slug, slug),
        ),
      );
    return row?.slug ?? null;
  }

  async listPublished(latestLimit?: number): Promise<Product[]> {
    if (latestLimit !== undefined) {
      const latest = await this.db
        .select()
        .from(products)
        .where(eq(products.status, "Published"))
        .orderBy(desc(products.createdAt), desc(products.id))
        .limit(latestLimit);
      return latest.reverse().map(productRecordToDomain);
    }
    const rows = await this.db
      .select()
      .from(products)
      .where(eq(products.status, "Published"))
      .orderBy(asc(products.createdAt), asc(products.id));
    return rows.map(productRecordToDomain);
  }

  async listAll(): Promise<Product[]> {
    const rows = await this.db
      .select()
      .from(products)
      .orderBy(asc(products.createdAt));
    return rows.map(productRecordToDomain);
  }

  async save(product: Product): Promise<Product> {
    const record = productToRecord(product);
    try {
      const [row] = await this.db
        .insert(products)
        .values(record)
        .onConflictDoUpdate({
          target: products.id,
          set: {
            sku: record.sku,
            slug: record.slug,
            name: record.name,
            description: record.description,
            imageUrl: record.imageUrl,
            imageAlt: record.imageAlt,
            priceToman: record.priceToman,
            status: record.status,
            updatedAt: record.updatedAt,
          },
        })
        .returning();
      return productRecordToDomain(row!);
    } catch (error) {
      throw mapProductWriteError(error);
    }
  }

  async update(
    product: Product,
    expectedUpdatedAt: Date,
  ): Promise<Product | null> {
    const { sku, slug, name, description, priceToman, status, updatedAt } =
      product;
    try {
      const [row] = await this.db
        .update(products)
        .set({
          sku,
          slug,
          name,
          description,
          imageUrl: product.image?.url ?? null,
          imageAlt: product.image?.alt ?? null,
          priceToman,
          status,
          updatedAt,
        })
        .where(
          and(
            eq(products.id, product.id),
            sql`date_trunc('milliseconds', ${products.updatedAt}) = ${expectedUpdatedAt.toISOString()}::timestamptz`,
          ),
        )
        .returning();
      return row ? productRecordToDomain(row) : null;
    } catch (error) {
      throw mapProductWriteError(error);
    }
  }

  async deleteById(id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(products)
      .where(eq(products.id, id))
      .returning({ id: products.id });
    return deleted.length > 0;
  }
}

function mapProductWriteError(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined;
  if (
    cause &&
    typeof cause === "object" &&
    "code" in cause &&
    cause.code === "23505" &&
    "constraint" in cause
  ) {
    if (cause.constraint === "products_sku_key")
      return conflict("product_sku_taken", "product SKU already exists");
    if (
      cause.constraint === "products_slug_key" ||
      cause.constraint === "product_slugs_pkey"
    ) {
      return conflict("product_slug_taken", "product slug already exists");
    }
  }
  return error;
}

export async function removeCatalogProduct(
  id: string,
): Promise<"deleted" | "archived" | "missing"> {
  const db = getDb();
  try {
    return await db.transaction(async (tx) => {
      const [product] = await tx
        .select({ id: products.id })
        .from(products)
        .where(eq(products.id, id))
        .for("update");
      if (!product) return "missing";
      await tx.delete(stockItems).where(sql`${stockItems.variantId} IN (
        SELECT ${productVariants.id} FROM ${productVariants}
        WHERE ${productVariants.productId} = ${id}
      )`);
      return (await new DrizzleProductRepository(tx).deleteById(id))
        ? "deleted"
        : "missing";
    });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    if (
      !cause ||
      typeof cause !== "object" ||
      !("code" in cause) ||
      cause.code !== "23503"
    )
      throw error;
    const [product] = await db
      .update(products)
      .set({ status: "Archived", updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning({ id: products.id });
    return product ? "archived" : "missing";
  }
}
