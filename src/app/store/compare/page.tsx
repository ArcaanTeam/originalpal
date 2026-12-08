import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import StoreComparePage from "@/lib/presentation/ui/features/compare/StoreComparePage";

export const metadata: Metadata = {
  title: "مقایسه محصولات",
  robots: { index: false, follow: true },
};

export default function CompareRoute(
  props: ComponentProps<typeof StoreComparePage>,
) {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری محصولات" />}>
      <StoreComparePage {...props} />
    </Suspense>
  );
}
