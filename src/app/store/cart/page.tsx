import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreCartContent from "@/lib/presentation/ui/features/cart/StoreCartContent";
import PendingCheckoutOrders from "@/lib/presentation/ui/features/order/PendingCheckoutOrders";

export const metadata: Metadata = {
  title: getDictionary().cart.title,
  robots: { index: false, follow: false },
};

export default function CartRoute() {
  return (
    <>
      <Suspense>
        <PendingCheckoutOrders />
      </Suspense>
      <Suspense>
        <StoreCartContent />
      </Suspense>
    </>
  );
}
