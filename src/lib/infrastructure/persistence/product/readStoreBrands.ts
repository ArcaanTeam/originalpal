import { and, asc, eq, exists, isNotNull, sql } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  brands,
  productBrands,
  products,
} from "@/lib/infrastructure/persistence/drizzle/schema";

const brand = { slug: brands.slug, name: brands.name };

export function listFeaturedStoreBrands() {
  const db = getDb();
  const inCatalog = db
    .select({ match: sql`1` })
    .from(productBrands)
    .innerJoin(products, eq(productBrands.productId, products.id))
    .where(
      and(
        eq(productBrands.brandSlug, brands.slug),
        eq(products.status, "Published"),
      ),
    );
  return db
    .select(brand)
    .from(brands)
    .where(and(isNotNull(brands.featuredPosition), exists(inCatalog)))
    .orderBy(asc(brands.featuredPosition), asc(brands.slug))
    .limit(8);
}

export async function readProductBrand(productId: string) {
  const [row] = await getDb()
    .select(brand)
    .from(productBrands)
    .innerJoin(brands, eq(brands.slug, productBrands.brandSlug))
    .where(eq(productBrands.productId, productId));
  return row ?? null;
}
