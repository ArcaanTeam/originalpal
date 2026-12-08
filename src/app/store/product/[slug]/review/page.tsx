import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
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
    <Suspense fallback={<LoadingIndicator label={labels.orders.loading} />}>
      <WriteProductReviewPage {...props} />
    </Suspense>
  );
}
