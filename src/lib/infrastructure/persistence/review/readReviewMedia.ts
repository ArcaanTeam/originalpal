import { and, eq, sql } from "drizzle-orm";
import "server-only";
import type { ReviewMediaAccess } from "@/lib/domain/review/reviewMedia";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  productReviewMedia,
  productReviews,
  products,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export const reviewMediaLinks = sql<{ id: string; mediaType: string }[]>`
  coalesce((
    select json_agg(json_build_object('id', media.id, 'mediaType', media.media_type) order by media.position)
    from ${productReviewMedia} as media where media.review_id = "product_reviews"."id"
  ), '[]'::json)
`;

export async function readReviewMedia(id: string, access?: ReviewMediaAccess) {
  const [file] = await getDb()
    .select({
      bytes: productReviewMedia.bytes,
      mediaType: productReviewMedia.mediaType,
    })
    .from(productReviewMedia)
    .innerJoin(
      productReviews,
      eq(productReviews.id, productReviewMedia.reviewId),
    )
    .innerJoin(products, eq(products.id, productReviews.productId))
    .where(
      and(
        eq(productReviewMedia.id, id),
        access
          ? "staff" in access
            ? undefined
            : eq(productReviews.customerId, access.customerId)
          : and(
              eq(productReviews.status, "approved"),
              eq(products.status, "Published"),
            ),
      ),
    )
    .limit(1);
  return file ?? null;
}
