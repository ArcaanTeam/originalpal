import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { CheckoutRepository } from "@/lib/application/port/order";
import type {
  PaymentAttemptRepository,
  PaymentGateway,
} from "@/lib/application/port/payment";
import { canAccessOrder, type OrderAccess } from "@/lib/domain/order/order";

export function startPaymentUseCase(
  orders: Pick<CheckoutRepository, "findOrder">,
  attempts: Pick<PaymentAttemptRepository, "save"> & {
    findReusable?(
      provider: string,
      orderId: string,
    ): Promise<{ authority: string } | null>;
  },
  gateway: Pick<PaymentGateway, "provider" | "start">,
  clock: () => Date,
) {
  return async (orderId: string, access: OrderAccess) => {
    const order = await orders.findOrder(orderId);
    if (!order || !canAccessOrder(order, access)) {
      throw notFound("order_not_found", "order not found");
    }
    if (
      order.status !== "pending_payment" ||
      order.reservationExpiresAt <= clock() ||
      order.payableToman === "0"
    ) {
      throw conflict("payment_order_unavailable", "order cannot be paid");
    }

    const provider = gateway.provider;
    const existing = await attempts.findReusable?.(provider, order.id);
    if (existing) return { provider, authority: existing.authority };

    const request = { orderId: order.id, amountToman: order.payableToman };
    const { authority } = await gateway.start(request);
    const payment = { provider, authority };
    if (!(await attempts.save({ ...request, ...payment }))) {
      const winner = await attempts.findReusable?.(provider, order.id);
      if (winner) return { provider, authority: winner.authority };
      throw conflict(
        "payment_attempt_conflict",
        "payment attempt already exists",
      );
    }
    return payment;
  };
}
