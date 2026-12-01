import { desc, eq } from "drizzle-orm";
import "server-only";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  productReviews,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { reviewMediaLinks } from "./readReviewMedia";

export function readCustomerReviews(
  db: DbExecutor,
  customerId: string,
  offset: number,
  limit: number,
) {
  return db
    .select({
      id: productReviews.id,
      title: productReviews.title,
      body: productReviews.body,
      pros: productReviews.pros,
      cons: productReviews.cons,
      media: reviewMediaLinks,
      status: productReviews.status,
      rating: productReviews.rating,
      date: productReviews.createdAt,
      product: products.name,
      productSlug: products.slug,
      productStatus: products.status,
    })
    .from(productReviews)
    .innerJoin(products, eq(products.id, productReviews.productId))
    .where(eq(productReviews.customerId, customerId))
    .orderBy(desc(productReviews.createdAt), desc(productReviews.id))
    .offset(offset)
    .limit(limit);
}
