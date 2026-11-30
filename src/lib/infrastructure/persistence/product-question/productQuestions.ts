import { and, desc, eq } from "drizzle-orm";
import "server-only";
import type {
  PublishedProductQuestion,
  SaveProductQuestion,
} from "@/lib/application/port/product-question";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  productQuestions,
  products,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export const saveProductQuestion: SaveProductQuestion = (question) =>
  getDb().transaction(async (tx) => {
    const [product] = await tx
      .select({ id: products.id })
      .from(products)
      .where(
        and(
          eq(products.id, question.productId),
          eq(products.status, "Published"),
        ),
      )
      .for("share");
    if (!product) return false;
    await tx.insert(productQuestions).values(question);
    return true;
  });

export function readPublishedProductQuestions(
  productId: string,
): Promise<PublishedProductQuestion[]> {
  return getDb()
    .select({
      id: productQuestions.id,
      body: productQuestions.body,
      answer: productQuestions.answer,
    })
    .from(productQuestions)
    .where(
      and(
        eq(productQuestions.productId, productId),
        eq(productQuestions.status, "approved"),
      ),
    )
    .orderBy(desc(productQuestions.createdAt), desc(productQuestions.id))
    .limit(30);
}
