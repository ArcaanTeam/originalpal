import { and, desc, eq, sql } from "drizzle-orm";
import "server-only";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { productReviews } from "@/lib/infrastructure/persistence/drizzle/schema";
import { reviewMediaLinks } from "./readReviewMedia";

export async function readPublishedReviews(productId: string) {
  const rows = await getDb()
    .select({
      id: productReviews.id,
      author: productReviews.author,
      rating: productReviews.rating,
      title: productReviews.title,
      body: productReviews.body,
      pros: productReviews.pros,
      cons: productReviews.cons,
      media: reviewMediaLinks,
      count: sql<number>`count(*) over ()`.mapWith(Number),
      average: sql<number>`avg(${productReviews.rating}) over ()`.mapWith(
        Number,
      ),
    })
    .from(productReviews)
    .where(
      and(
        eq(productReviews.productId, productId),
        eq(productReviews.status, "approved"),
      ),
    )
    .orderBy(desc(productReviews.createdAt), desc(productReviews.id))
    .limit(12);
  return {
    count: rows[0]?.count ?? 0,
    average: rows[0]?.average ?? 0,
    reviews: rows.map(
      ({ id, author, rating, title, body, pros, cons, media }) => ({
        id,
        author,
        rating,
        title,
        body,
        pros,
        cons,
        media,
      }),
    ),
  };
}
