import { expect, it, vi } from "vitest";
import { submitReviewUseCase } from "./submitReview";

it("validates ratings and saves normalized feedback for moderation", async () => {
  const save = vi.fn().mockResolvedValue("created");
  const submit = submitReviewUseCase(save);
  const input = {
    customerId: "customer",
    productId: "product",
    rating: 4,
    title: " عنوان ",
    body: " متن ",
  };
  await expect(submit({ ...input, rating: 6 })).rejects.toMatchObject({
    reasonCode: "review_invalid",
  });
  expect(save).not.toHaveBeenCalled();
  await submit(input);
  expect(save).toHaveBeenCalledExactlyOnceWith({
    ...input,
    title: "عنوان",
    body: "متن",
  });
});

it("distinguishes duplicate reviews from missing products", async () => {
  const save = vi
    .fn()
    .mockResolvedValueOnce("duplicate")
    .mockResolvedValueOnce("missing");
  const submit = submitReviewUseCase(save);
  const input = {
    customerId: "customer",
    productId: "product",
    rating: 4,
    title: "عنوان",
    body: "متن",
  };
  await expect(submit(input)).rejects.toMatchObject({
    reasonCode: "review_already_exists",
  });
  await expect(submit(input)).rejects.toMatchObject({
    reasonCode: "product_not_found",
  });
});

it("normalizes optional strengths and drawbacks and rejects oversized notes", async () => {
  const save = vi.fn().mockResolvedValue("created");
  const submit = submitReviewUseCase(save);
  const review = {
    customerId: "customer",
    productId: "product",
    rating: 4,
    title: "عنوان",
    body: "متن",
  };
  await expect(
    submit({ ...review, cons: "x".repeat(501) }),
  ).rejects.toMatchObject({
    reasonCode: "review_invalid",
  });
  expect(save).not.toHaveBeenCalled();
  await submit({ ...review, pros: " وزن سبک ", cons: "   " });
  expect(save).toHaveBeenCalledExactlyOnceWith({ ...review, pros: "وزن سبک" });
});
