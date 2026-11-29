import { expect, it, vi } from "vitest";
import { moderateReviewUseCase } from "./moderateReview";

it("only accepts decisions the repository applies to a pending review", async () => {
  const update = vi
    .fn()
    .mockResolvedValueOnce(true)
    .mockResolvedValueOnce(false);
  const moderate = moderateReviewUseCase(update);
  await expect(moderate("review", "approved")).resolves.toBeUndefined();
  await expect(moderate("review", "rejected")).rejects.toMatchObject({
    reasonCode: "review_not_pending",
  });
  expect(update).toHaveBeenCalledWith("review", "approved");
});
