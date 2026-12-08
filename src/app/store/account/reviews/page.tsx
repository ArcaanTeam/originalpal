import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import CustomerReviewsPage from "@/lib/presentation/ui/features/customer/CustomerReviewsPage";

const labels = getDictionary().customerReviews;
export const metadata: Metadata = {
  title: labels.title,
  robots: { index: false, follow: false },
};

export default function CustomerReviewsRoute(
  props: ComponentProps<typeof CustomerReviewsPage>,
) {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.loading} />}>
      <CustomerReviewsPage {...props} />
    </Suspense>
  );
}
