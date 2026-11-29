import "server-only";
import { notFound } from "@/lib/application/errors";
import type { CheckoutRepository } from "@/lib/application/port/order";
import type {
  PaymentAttemptRepository,
  PaymentReceiptOutcome,
} from "@/lib/application/port/payment";
import { canAccessOrder, type OrderAccess } from "@/lib/domain/order/order";

export function approveDemoPaymentUseCase(
  attempts: Pick<PaymentAttemptRepository, "find">,
  orders: Pick<CheckoutRepository, "findOrder">,
  gateway: { provider: string; approve(authority: string): void },
  confirm: (
    provider: string,
    authority: string,
  ) => Promise<PaymentReceiptOutcome | null>,
) {
  return async (authority: string, access: OrderAccess) => {
    const attempt = await attempts.find(gateway.provider, authority);
    const order = attempt && (await orders.findOrder(attempt.orderId));
    if (!order || !canAccessOrder(order, access)) {
      throw notFound("order_not_found", "order not found");
    }
    gateway.approve(authority);
    return confirm(gateway.provider, authority);
  };
}
