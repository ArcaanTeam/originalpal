import { and, asc, count, eq } from "drizzle-orm";
import "server-only";
import type { CollectionQuery } from "@/lib/application/collection/collection";
import type { ReviewDecision } from "@/lib/application/usecase/review/moderateReview";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  pageSqlCollection,
  sqlCollectionClause,
} from "@/lib/infrastructure/persistence/drizzle/collection";
import {
  products,
  productReviews,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { reviewMediaLinks } from "./readReviewMedia";

function pendingReviewRows(db: DbExecutor) {
  return db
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
    .innerJoin(products, eq(products.id, productReviews.productId));
}

export function listPendingReviews() {
  return pendingReviewRows(getDb())
    .where(eq(productReviews.status, "pending"))
    .orderBy(asc(productReviews.createdAt), asc(productReviews.id))
    .limit(50);
}

export function readPendingReviewPage(query: CollectionQuery) {
  const clause = sqlCollectionClause(query, {
    id: productReviews.id,
    fallbackOrder: asc(productReviews.createdAt),
    search: [
      productReviews.title,
      productReviews.author,
      productReviews.body,
      products.name,
    ],
    fields: {
      title: productReviews.title,
      product: products.name,
      rating: productReviews.rating,
      author: productReviews.author,
      createdAt: productReviews.createdAt,
    },
  });
  const where = and(eq(productReviews.status, "pending"), clause.where);
  return getDb().transaction(
    async (db) => {
      const [{ total }] = await db
        .select({ total: count() })
        .from(productReviews)
        .innerJoin(products, eq(products.id, productReviews.productId))
        .where(where);
      return pageSqlCollection(query, total, (offset, limit) =>
        pendingReviewRows(db)
          .where(where)
          .orderBy(...clause.orderBy)
          .offset(offset)
          .limit(limit),
      );
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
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
