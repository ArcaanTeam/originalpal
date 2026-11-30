import "server-only";
import { getPreviewCustomerAuth } from "@/lib/infrastructure/customer/previewCustomerAuth";

export function canUseDemoPayment(
  env: Readonly<Record<string, string | undefined>>,
  ordersEnabled: boolean,
) {
  return (
    ordersEnabled &&
    env.ENABLE_DEMO_PAYMENTS === "true" &&
    (env.NODE_ENV === "development" || getPreviewCustomerAuth(env) !== null)
  );
}
