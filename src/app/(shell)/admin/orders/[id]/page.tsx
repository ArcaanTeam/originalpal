import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import { AdminOrderPage } from "@/lib/presentation/ui/features/order/AdminOrderPages";

export default function OrderDetailRoute(
  props: ComponentProps<typeof AdminOrderPage>,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().orders.loading} />}
    >
      <AdminOrderPage {...props} />
    </Suspense>
  );
}
