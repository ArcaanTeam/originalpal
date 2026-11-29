import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { AdminOrdersPage } from "@/lib/presentation/ui/features/order/AdminOrderPages";

export default function OrdersRoute(
  props: ComponentProps<typeof AdminOrdersPage>,
) {
  return (
    <Suspense fallback={<p role="status">{getDictionary().orders.loading}</p>}>
      <AdminOrdersPage {...props} />
    </Suspense>
  );
}
