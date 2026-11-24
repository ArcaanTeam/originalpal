import { asc, eq } from "drizzle-orm";
import "server-only";
import type { ProductRepository } from "@/lib/application/port/product";
import type { Product } from "@/lib/domain/entity/product";
import {
  getDb,
  type DbExecutor,
} from "@/lib/infrastructure/persistence/drizzle/client";
import { products } from "@/lib/infrastructure/persistence/drizzle/schema";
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

  async listPublished(): Promise<Product[]> {
    const rows = await this.db
      .select()
      .from(products)
      .where(eq(products.status, "Published"))
      .orderBy(asc(products.createdAt));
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
          priceToman: record.priceToman,
          status: record.status,
          updatedAt: record.updatedAt,
        },
      })
      .returning();
    return productRecordToDomain(row!);
  }

  async deleteById(id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(products)
      .where(eq(products.id, id))
      .returning({ id: products.id });
    return deleted.length > 0;
  }
}
