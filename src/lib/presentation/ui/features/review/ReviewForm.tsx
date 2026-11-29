"use client";

import useSubmitReview from "@/lib/presentation/data/feature/review/useSubmitReview";
import ReviewFormUI from "./ReviewFormUI";

export default function ReviewForm({ productId }: { productId: string }) {
  const review = useSubmitReview(productId);
  return (
    <ReviewFormUI
      pending={review.isPending}
      submitted={review.isSuccess}
      onSubmit={(data) => review.mutate(data)}
      error={
        review.error?.message === "duplicate"
          ? "قبلاً برای این محصول دیدگاه ثبت کرده‌اید."
          : review.isError
            ? "ارسال دیدگاه ناموفق بود. دوباره تلاش کنید."
            : undefined
      }
    />
  );
}
