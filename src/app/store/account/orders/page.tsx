import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import CustomerOrdersPage from "@/lib/presentation/ui/features/customer/CustomerOrdersPage";

export const metadata: Metadata = {
  title: "سفارش‌های من",
  robots: { index: false, follow: false },
};

export default function CustomerOrdersRoute(
  props: ComponentProps<typeof CustomerOrdersPage>,
) {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری سفارش‌ها</p>}>
      <CustomerOrdersPage {...props} />
    </Suspense>
  );
}
