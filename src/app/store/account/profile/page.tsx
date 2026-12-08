import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import CustomerAccountPage from "@/lib/presentation/ui/features/customer/CustomerAccountPage";

const labels = getDictionary();
export const metadata: Metadata = {
  title: labels.customer.account,
  robots: { index: false, follow: false },
};

export default function CustomerAccountRoute(
  props: ComponentProps<typeof CustomerAccountPage>,
) {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.orders.loading} />}>
      <CustomerAccountPage {...props} />
    </Suspense>
  );
}
