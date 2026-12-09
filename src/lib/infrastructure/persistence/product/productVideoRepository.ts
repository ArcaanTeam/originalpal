import { and, eq } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  productVideos,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export async function readProductVideoName(productId: string) {
  const [video] = await getDb()
    .select({ fileName: productVideos.fileName })
    .from(productVideos)
    .where(eq(productVideos.productId, productId));
  return video?.fileName ?? null;
}

export async function readPublishedProductVideo(productId: string) {
  const [video] = await getDb()
    .select({ bytes: productVideos.bytes })
    .from(productVideos)
    .innerJoin(products, eq(products.id, productVideos.productId))
    .where(
      and(
        eq(productVideos.productId, productId),
        eq(products.status, "Published"),
      ),
    );
  return video?.bytes ?? null;
}

export async function saveProductVideo(
  productId: string,
  fileName: string,
  bytes: Buffer,
) {
  await getDb()
    .insert(productVideos)
    .values({ productId, fileName, bytes })
    .onConflictDoUpdate({
      target: productVideos.productId,
      set: { fileName, bytes },
    });
}

export async function removeProductVideo(productId: string) {
  await getDb()
    .delete(productVideos)
    .where(eq(productVideos.productId, productId));
}
