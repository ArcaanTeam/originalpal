import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import StoreComparePage from "@/lib/presentation/ui/features/compare/StoreComparePage";

export const metadata: Metadata = {
  title: "مقایسه محصولات",
  robots: { index: false, follow: true },
};

export default function CompareRoute(
  props: ComponentProps<typeof StoreComparePage>,
) {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری محصولات</p>}>
      <StoreComparePage {...props} />
    </Suspense>
  );
}
