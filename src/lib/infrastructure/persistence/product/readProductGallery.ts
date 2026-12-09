import { asc, eq, inArray } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { productGalleryImages } from "@/lib/infrastructure/persistence/drizzle/schema";

const images = productGalleryImages;
const image = { url: images.url, alt: images.alt, title: images.title };

export function readProductGallery(productId: string) {
  return getDb()
    .select(image)
    .from(images)
    .where(eq(images.productId, productId))
    .orderBy(asc(images.position));
}

export async function readProductGalleryCovers(ids: string[]) {
  if (!ids.length) return new Map<string, { url: string; alt: string }>();
  const rows = await getDb()
    .selectDistinctOn([images.productId], {
      ...image,
      productId: images.productId,
    })
    .from(images)
    .where(inArray(images.productId, ids))
    .orderBy(asc(images.productId), asc(images.position));
  return new Map(rows.map(({ productId, ...cover }) => [productId, cover]));
}
