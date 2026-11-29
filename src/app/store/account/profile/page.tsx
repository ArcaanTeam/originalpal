import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CustomerAccountPage from "@/lib/presentation/ui/features/customer/CustomerAccountPage";

const labels = getDictionary();
export const metadata: Metadata = {
  title: labels.customer.account,
  robots: { index: false, follow: false },
};

export default function CustomerAccountRoute() {
  return (
    <Suspense fallback={<p role="status">{labels.orders.loading}</p>}>
      <CustomerAccountPage />
    </Suspense>
  );
}
