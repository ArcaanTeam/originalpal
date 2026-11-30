import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import GuestOrderTrackingPage from "@/lib/presentation/ui/features/order/GuestOrderTrackingPage";

const labels = getDictionary();
export const metadata: Metadata = {
  title: labels.checkout.payment,
  robots: { index: false, follow: false },
};

export default function CheckoutRoute({
  searchParams,
}: Pick<ComponentProps<typeof GuestOrderTrackingPage>, "searchParams">) {
  return (
    <Suspense fallback={<p role="status">{labels.orders.loading}</p>}>
      <GuestOrderTrackingPage
        checkoutView="payment"
        searchParams={searchParams}
      />
    </Suspense>
  );
}
