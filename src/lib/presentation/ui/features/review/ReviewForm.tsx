"use client";

import useSubmitReview from "@/lib/presentation/data/feature/review/useSubmitReview";
import { formatMessage } from "@/lib/presentation/i18n/dictionary";
import ReviewFormUI, { type ReviewFormTranslations } from "./ReviewFormUI";

export default function ReviewForm({
  productId,
  translations,
}: {
  productId: string;
  translations: ReviewFormTranslations & {
    score: string;
    duplicate: string;
    failed: string;
  };
}) {
  const review = useSubmitReview(productId);
  return (
    <ReviewFormUI
      translations={translations}
      ratings={["۱", "۲", "۳", "۴", "۵"].map((score) =>
        formatMessage(translations.score, { score }),
      )}
      pending={review.isPending}
      submitted={review.isSuccess}
      onSubmit={(data) => review.mutate(data)}
      error={
        review.error?.message === "duplicate"
          ? translations.duplicate
          : review.isError
            ? translations.failed
            : undefined
      }
    />
  );
}
