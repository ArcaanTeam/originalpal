import "server-only";
import { conflict } from "@/lib/application/errors";

export type ReviewDecision = "approved" | "rejected";

export function moderateReviewUseCase(
  update: (id: string, decision: ReviewDecision) => Promise<boolean>,
) {
  return async (id: string, decision: ReviewDecision): Promise<void> => {
    if (!(await update(id, decision)))
      throw conflict("review_not_pending", "review is no longer pending");
  };
}
