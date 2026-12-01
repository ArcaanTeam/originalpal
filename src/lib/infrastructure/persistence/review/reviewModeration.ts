import { and, asc, eq } from "drizzle-orm";
import "server-only";
import type { ReviewDecision } from "@/lib/application/usecase/review/moderateReview";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  productReviews,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { reviewMediaLinks } from "./readReviewMedia";

export function listPendingReviews() {
  return getDb()
    .select({
      id: productReviews.id,
      product: products.name,
      rating: productReviews.rating,
      author: productReviews.author,
      title: productReviews.title,
      body: productReviews.body,
      pros: productReviews.pros,
      cons: productReviews.cons,
      media: reviewMediaLinks,
      createdAt: productReviews.createdAt,
    })
    .from(productReviews)
    .innerJoin(products, eq(products.id, productReviews.productId))
    .where(eq(productReviews.status, "pending"))
    .orderBy(asc(productReviews.createdAt), asc(productReviews.id))
    .limit(50);
}

export async function updateReviewDecision(
  id: string,
  decision: ReviewDecision,
) {
  const [row] = await getDb()
    .update(productReviews)
    .set({ status: decision })
    .where(and(eq(productReviews.id, id), eq(productReviews.status, "pending")))
    .returning({ id: productReviews.id });
  return Boolean(row);
}
