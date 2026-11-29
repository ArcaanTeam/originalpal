import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import WishlistPage from "@/lib/presentation/ui/features/wishlist/WishlistPage";

export const metadata: Metadata = {
  title: "علاقه‌مندی‌ها",
  robots: { index: false, follow: false },
};

export default function WishlistRoute(
  props: ComponentProps<typeof WishlistPage>,
) {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری علاقه‌مندی‌ها</p>}>
      <WishlistPage {...props} />
    </Suspense>
  );
}
