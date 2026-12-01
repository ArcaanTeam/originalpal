import { and, eq } from "drizzle-orm";
import "server-only";
import type { ReviewSubmission } from "@/lib/application/usecase/review/submitReview";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  productReviews,
  productReviewMedia,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export function saveReview(review: ReviewSubmission) {
  return getDb().transaction(async (tx) => {
    const [product] = await tx
      .select({ id: products.id })
      .from(products)
      .where(
        and(
          eq(products.id, review.productId),
          eq(products.status, "Published"),
        ),
      )
      .for("share");
    if (!product) return "missing" as const;

    const { media, ...fields } = review;
    const [created] = await tx
      .insert(productReviews)
      .values({
        ...fields,
        author: review.author ?? "کاربر فروشگاه",
        status: "pending",
      })
      .onConflictDoNothing({
        target: [productReviews.productId, productReviews.customerId],
      })
      .returning({ id: productReviews.id });
    if (!created) return "duplicate" as const;
    if (media?.length) {
      await tx.insert(productReviewMedia).values(
        media.map((file, position) => ({
          reviewId: created.id,
          position,
          mediaType: file.mediaType,
          bytes: Buffer.from(file.bytes),
        })),
      );
    }
    return "created" as const;
  });
}
