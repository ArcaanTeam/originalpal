import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { AdminOrderPage } from "@/lib/presentation/ui/features/order/AdminOrderPages";

export default function OrderDetailRoute(
  props: ComponentProps<typeof AdminOrderPage>,
) {
  return (
    <Suspense fallback={<p role="status">{getDictionary().orders.loading}</p>}>
      <AdminOrderPage {...props} />
    </Suspense>
  );
}
