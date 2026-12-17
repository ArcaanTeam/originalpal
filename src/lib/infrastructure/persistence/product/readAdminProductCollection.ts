import { count, desc } from "drizzle-orm";
import "server-only";
import type { CollectionQuery } from "@/lib/application/collection/collection";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  pageSqlCollection,
  sqlCollectionClause,
} from "@/lib/infrastructure/persistence/drizzle/collection";
import { products } from "@/lib/infrastructure/persistence/drizzle/schema";
import { productRecordToDomain } from "./mapper";

export function readAdminProductCollection(query: CollectionQuery) {
  const { where, orderBy } = sqlCollectionClause(query, {
    id: products.id,
    fallbackOrder: desc(products.createdAt),
    search: [products.displayId, products.name, products.sku, products.slug],
    fields: {
      display_id: products.displayId,
      name: products.name,
      sku: products.sku,
      slug: products.slug,
      price_toman: products.priceToman,
      status: products.status,
      created_at: products.createdAt,
    },
  });
  return getDb().transaction(
    async (db) => {
      const [{ total }] = await db
        .select({ total: count() })
        .from(products)
        .where(where);
      const result = await pageSqlCollection(query, total, (offset, limit) =>
        db
          .select()
          .from(products)
          .where(where)
          .orderBy(...orderBy)
          .offset(offset)
          .limit(limit),
      );
      return { ...result, rows: result.rows.map(productRecordToDomain) };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}
