import "server-only";
import { conflict, invalid, notFound } from "@/lib/application/errors";
import type { ReviewMedia } from "@/lib/domain/review/reviewMedia";
import { reviewNoteMaxLength } from "@/lib/domain/review/reviewNote";

export interface ReviewSubmission {
  customerId: string;
  productId: string;
  rating: number;
  title: string;
  body: string;
  author?: string;
  pros?: string;
  cons?: string;
  media?: ReviewMedia[];
}

export function submitReviewUseCase(
  save: (
    review: ReviewSubmission,
  ) => Promise<"created" | "duplicate" | "missing">,
) {
  return async (review: ReviewSubmission): Promise<void> => {
    const { pros, cons, ...fields } = review;
    const strengths = pros?.trim();
    const drawbacks = cons?.trim();
    const title = review.title.trim();
    const body = review.body.trim();
    if (
      !Number.isInteger(review.rating) ||
      review.rating < 1 ||
      review.rating > 5 ||
      !title ||
      title.length > 160 ||
      !body ||
      body.length > 3000 ||
      (strengths?.length ?? 0) > reviewNoteMaxLength ||
      (drawbacks?.length ?? 0) > reviewNoteMaxLength
    ) {
      throw invalid("review_invalid", "invalid review");
    }

    const result = await save({
      ...fields,
      title,
      body,
      ...(strengths && { pros: strengths }),
      ...(drawbacks && { cons: drawbacks }),
    });
    if (result === "missing")
      throw notFound("product_not_found", "product not found");
    if (result === "duplicate")
      throw conflict("review_already_exists", "review already submitted");
  };
}
