import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import CustomerOrdersPage from "@/lib/presentation/ui/features/customer/CustomerOrdersPage";

export const metadata: Metadata = {
  title: "سفارش‌های من",
  robots: { index: false, follow: false },
};

export default function CustomerOrdersRoute(
  props: ComponentProps<typeof CustomerOrdersPage>,
) {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری سفارش‌ها" />}>
      <CustomerOrdersPage {...props} />
    </Suspense>
  );
}
