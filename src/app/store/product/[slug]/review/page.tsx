import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import WriteProductReviewPage from "@/lib/presentation/ui/features/review/WriteProductReviewPage";

const labels = getDictionary();

export const metadata: Metadata = {
  title: labels.reviewForm.heading,
  robots: { index: false, follow: false },
};

export default function WriteProductReviewRoute(
  props: ComponentProps<typeof WriteProductReviewPage>,
) {
  return (
    <Suspense fallback={<p role="status">{labels.orders.loading}</p>}>
      <WriteProductReviewPage {...props} />
    </Suspense>
  );
}
