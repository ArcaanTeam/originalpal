import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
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
    <Suspense fallback={<p role="status">{labels.loading}</p>}>
      <CustomerReviewsPage {...props} />
    </Suspense>
  );
}
