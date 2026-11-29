import "server-only";
import { conflict, invalid, notFound } from "@/lib/application/errors";

export interface ReviewSubmission {
  customerId: string;
  productId: string;
  rating: number;
  title: string;
  body: string;
}

export function submitReviewUseCase(
  save: (
    review: ReviewSubmission,
  ) => Promise<"created" | "duplicate" | "missing">,
) {
  return async (review: ReviewSubmission): Promise<void> => {
    const title = review.title.trim();
    const body = review.body.trim();
    if (
      !Number.isInteger(review.rating) ||
      review.rating < 1 ||
      review.rating > 5 ||
      !title ||
      title.length > 160 ||
      !body ||
      body.length > 3000
    ) {
      throw invalid("review_invalid", "invalid review");
    }

    const result = await save({ ...review, title, body });
    if (result === "missing")
      throw notFound("product_not_found", "product not found");
    if (result === "duplicate")
      throw conflict("review_already_exists", "review already submitted");
  };
}
