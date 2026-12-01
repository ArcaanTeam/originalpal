"use client";

import useSubmitReview from "@/lib/presentation/data/feature/review/useSubmitReview";
import { formatMessage } from "@/lib/presentation/i18n/dictionary";
import ReviewFormUI, { type ReviewFormTranslations } from "./ReviewFormUI";

export default function ReviewForm({
  productId,
  displayName,
  translations,
}: {
  productId: string;
  displayName?: string | null;
  translations: ReviewFormTranslations & {
    score: string;
    showName: string;
    duplicate: string;
    failed: string;
    invalidMedia: string;
  };
}) {
  const review = useSubmitReview(productId);
  return (
    <ReviewFormUI
      translations={translations}
      showNameLabel={
        displayName
          ? formatMessage(translations.showName, { name: displayName })
          : undefined
      }
      ratings={["۱", "۲", "۳", "۴", "۵"].map((score) =>
        formatMessage(translations.score, { score }),
      )}
      pending={review.isPending}
      submitted={review.isSuccess}
      onSubmit={(data) => review.mutate(data)}
      error={
        review.error?.message === "duplicate"
          ? translations.duplicate
          : review.error?.message === "invalid_media"
            ? translations.invalidMedia
            : review.isError
              ? translations.failed
              : undefined
      }
    />
  );
}
