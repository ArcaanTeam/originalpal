import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import { AdminOrderPage } from "@/lib/presentation/ui/features/order/AdminOrderPages";
import { archiveOrder, sendOrderMessage } from "./actions";

export default function OrderDetailRoute(
  props: Omit<ComponentProps<typeof AdminOrderPage>, "archive" | "send">,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().orders.loading} />}
    >
      <AdminOrderPage
        {...props}
        archive={archiveOrder}
        send={sendOrderMessage}
      />
    </Suspense>
  );
}
