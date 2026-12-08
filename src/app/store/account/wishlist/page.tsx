import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import WishlistPage from "@/lib/presentation/ui/features/wishlist/WishlistPage";

export const metadata: Metadata = {
  title: "علاقه‌مندی‌ها",
  robots: { index: false, follow: false },
};

export default function WishlistRoute(
  props: ComponentProps<typeof WishlistPage>,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label="در حال بارگذاری علاقه‌مندی‌ها" />}
    >
      <WishlistPage {...props} />
    </Suspense>
  );
}
