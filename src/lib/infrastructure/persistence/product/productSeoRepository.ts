import { eq } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  productSeo,
} from "@/lib/infrastructure/persistence/drizzle/schema";

type ProductSeoFields = Pick<
  typeof productSeo.$inferSelect,
  "productId" | "title" | "description" | "noindex" | "updatedAt"
> &
  Partial<
    Pick<
      typeof productSeo.$inferSelect,
      "heading" | "pageTitle" | "coverTitle" | "synonyms" | "tags"
    >
  >;

export async function readProductSeo(
  productId: string,
): Promise<ProductSeoFields | null> {
  const [row] = await getDb()
    .select()
    .from(productSeo)
    .where(eq(productSeo.productId, productId));
  return row ?? null;
}

export async function saveProductSeo(
  productId: string,
  fields: {
    title: string | null;
    description: string | null;
    noindex: boolean;
    heading: string | null;
    pageTitle: string | null;
    coverTitle: string | null;
    synonyms: string | null;
    tags: string | null;
  },
) {
  const values = { ...fields, updatedAt: new Date() };
  await getDb()
    .insert(productSeo)
    .values({ productId, ...values })
    .onConflictDoUpdate({
      target: productSeo.productId,
      set: values,
    });
}

export async function listNoindexProductSlugs() {
  const rows = await getDb()
    .select({ slug: products.slug })
    .from(productSeo)
    .innerJoin(products, eq(products.id, productSeo.productId))
    .where(eq(productSeo.noindex, true));
  return new Set(rows.map(({ slug }) => slug));
}
